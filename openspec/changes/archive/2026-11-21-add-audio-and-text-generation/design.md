# Design

## Context

All state lives in `PollinationsProvider`. For images it holds `settings`, `imagesData`, `text` (the prompt) and `downloads`, and `useModels` loads `/image/models` on mount. `usePrompt` runs one 9-image batch at a time. Each batch has an `AbortController`, `fetchWithTimeout`, a 5 s `sleep(ms, signal)` between requests, placeholder cards replaced by `id`, `readErrorMessage` for Pollinations error JSON, object-URL release when a batch is replaced, and `isGenerating`/`stopGeneration`. `Layout` switches on `route` (`"create"` / `"download"`). Downloads persist in IndexedDB as `{ id, blob, alt, seed, size, savedAt }`.

Checked against the live API (2026-11-21):
- `GET /text/{prompt}?model=&seed=` returns `text/plain`. `/text/models` lists 161 free models with `category: "text"`. Free `decision` models are also listed and are not chat models.
- `GET /audio/{text}?model=&voice=&seed=` returns `audio/mpeg` by default. `/audio/models` has 11 free models. 4 of them are text-to-speech (`openai/tts-1`, `openai/tts-1-hd`, `microsoft/mai-voice-2.1`, `microsoft/mai-voice-2.1-flash`), each with a `voices` array (6 or 97 voices). The other 7 are transcription models (`input_modalities: ["audio"]`, output text).
- Both endpoints answer 401 without the key, with the same `{ success: false, error: { message } }` shape, and send `Access-Control-Allow-Origin: *`.
- The text seed accepts up to 2^53−1 and the audio seed up to 4294967295, so the app's 0–999999999 seed plus 2 fits both.

Constraints from AGENTS.md: JavaScript only, no router, no Axios, the template markup and classes unchanged, and barrels for every folder.

## Goals / Non-Goals

**Goals:**
- One batch engine shared by all three kinds, so stop, cancel and timeout behave the same everywhere and are fixed in one place.
- The image page's behaviour and its context fields (`settings`, `text`, `imagesData`, `handleGenerateImages`, `isGenerating`, `stopGeneration`, `handleChange`, `handleClick`) stay as they are, so the image specs need no changes.
- Downloads already in users' IndexedDB keep working with no migration step.

**Non-Goals:**
- Merging the image settings logic (ratio lock, size validation) into a generic settings model.
- Global rate limiting across pages. Each page paces only its own batch.
- Rendering Markdown in text answers. Answers are shown as plain text.

## Decisions

### 1. Extract a generic `useBatch` hook; `usePrompt` becomes the image wrapper

`src/hooks/useBatch.js` takes `setResults` and a config `{ count, buildUrl(args, seed), readResult(response) }` and returns `{ start(args), isGenerating, stop }`. It holds everything that is in `usePrompt` today: `batchRef`, abort on unmount, the base-seed rule (`seed` or a random value below 1,000,000, image `i` uses `base + i`), placeholder cards with `seed` and `kind`, `fetchWithTimeout` with the auth header, `readErrorMessage`, the "Unable to load!" timeout text, the 5 s `sleep`, the success toast, the `signal.aborted` checks after every await, object-URL release on replace, and the late-finish guard on `isGenerating`.

`readResult` returns the fields to merge into the card plus an optional `objectUrl` for the hook to track:
- image: `blob` → `{ image: url, blob, size }` (as today)
- audio: `blob` → `{ audio: url, blob, size, voice }`
- text: `await response.text()` → `{ text, blob: new Blob([text], { type: "text/plain;charset=utf-8" }), size: blob.size }`, with no object URL

`usePrompt` keeps its signature and its submit checks (no model, invalid size) before calling `start`. Audio and text checks (no model) live in their own wrappers at the same early return.

*Alternatives:* copy `usePrompt` into `useAudioPrompt` and `useTextPrompt`. That would mean three copies of the abort and late-finish logic, which took several changes to get right. Another option was one hook keyed by `kind` with `if` branches, which mixes concerns and is harder to read than a config object.

### 2. Per-kind page state in the provider, with image fields unchanged

The provider keeps the image fields flat, as today, and adds two objects to the context, `audioPage` and `textPage` (not `audio` and `text`, because `text` is already the image prompt). Each comes from a `useMediaPage(config)` hook, which holds that page's model list, settings, prompt, results and `useBatch`. The configs are `AUDIO_PAGE` and `TEXT_PAGE` in `src/Providers/mediaPages.js`. Each has the same shape: `{ models, loading, error, settings, handleChange, prompt, setPrompt, results, generate(), isGenerating, stop }`. A small hook, `useCreatePage(kind)` in `src/hooks`, reads the context and returns that uniform shape for any kind, mapping the image fields for `"image"`. `SearchBar` and `ImagePresets` use it with a `kind` prop, so `SearchBar`'s markup is shared and only its placeholder text changes: "Create with Prompts", "Type the text to speak" or "Ask anything".

*Alternative:* move image into the same object shape. That is cleaner, but it renames fields that the image specs, `AGENTS.md` and five components rely on, which adds risk for no change in behaviour. A later refactor can do it.

### 3. `useModels(path, toModels, { toastId, message })`

`useModels` takes the endpoint path and a mapping function. The image call passes today's filter, toast id and message, so it behaves exactly as before. The provider calls it three times on mount:
- audio: `category === "audio" && !paid_only && input_modalities includes "text" && output_modalities includes "audio"` → `{ name, title, voices }`, toast id `audio-models-failed`, "Failed to fetch audio models!"
- text: `category === "text" && !paid_only` → `{ name, title }`, toast id `text-models-failed`, "Failed to fetch text models!"

Each kind gets its own message, so an offline start shows three different toasts rather than three identical ones.

*Alternative:* load the audio and text lists only when their page first opens. That saves two requests for users who only make images, but it adds "loaded yet?" state to the provider, and the specs say the lists load on start. The lists are small JSON responses.

### 4. Audio settings: voice tracks the model

Audio settings are `{ model, voice, seed }`. When the models arrive, the page sets `model` to the first model and `voice` to its first voice. In `audioPage.handleChange`, a `model` change also sets `voice` to the new model's first voice (or `""`). `seed` uses the existing `SEED_PATTERN`, which moves from the provider into `src/const` so all three pages share it. `generateAudioURL` leaves out `voice` when it is `""`. It does not send `response_format`, so the API's mp3 default applies.

Text settings are `{ model, seed }`. The URL builders `generateAudioURL` and `generateTextURL` follow `generateImageURL`: they encode the prompt into the path, build a `URLSearchParams` and return `null` without a model or prompt.

### 5. Cards: a `ResultCard` dispatcher, with new cards in the same shell

`ResultCard` renders `ImageCard`, `AudioCard` or `TextCard` by `item.kind`, defaulting to image. `ImagePresets` maps every grid through it. `AudioCard` and `TextCard` use the same outer `div` classes as `ImageCard`, plus its seed badge, its "×" remove button and the bottom-right `DownloadIcon`, so the grid looks the same. Their content area is the same `h-48` box:
- Audio: a native `<audio controls>` (it provides play, pause and seek, with no dependency) and the voice name, with bottom padding so the download icon does not cover the controls.
- Text: `{item.text}` as a React text child in a `whitespace-pre-wrap overflow-y-auto` box. React escapes it, which covers the "HTML shown literally" scenario. Never use `dangerouslySetInnerHTML`.

Loading and error states are copied from `ImageCard` (`Loader`, `errorMsz`). The audio and text cards share them, and the badge, remove and download controls, through `components/ui/MediaCardShell`. `ImageCard` itself only changes its download call.

### 6. Downloads: add `kind` to records, no database version bump

IndexedDB stores whole objects, so new fields need no schema upgrade. Records become `{ id, kind, blob, alt, seed, size, savedAt, voice? }`. A record without `kind` is an image, which covers existing users. `toDownloadEntry` branches on kind:
- image: `image: objectURL` (unchanged)
- audio: `audio: objectURL` and `voice`
- text: `text: await blob.text()`, with no object URL kept

Loading text needs `blob.text()`, so `loadDownloads().then(...)` maps the records with `Promise.all`. `removeDownload` revokes `entry.image ?? entry.audio` when one exists.

`fileExtension(type, kind)` adds the audio types (`audio/mpeg` → `.mp3`, `audio/wav`, `audio/x-wav` and `audio/wave` → `.wav`, `audio/ogg` → `.ogg`, `audio/opus` → `.opus`, `audio/aac` → `.aac`, `audio/flac` → `.flac`) and `text/plain` → `.txt`. Unknown types fall back by kind: `.png` for image, `.mp3` for audio, `.txt` for text. An extension is used only when the type matches the kind (`audio/…` for audio, `image/…` for image). `imgDownloader(url, name)` is reused through one helper, `saveItemFile(item)`, which every card calls. For text, it makes a temporary object URL from the blob, or from `new Blob([text])` for a kept entry, and revokes it shortly after the click.

### 7. Routes and header

The routes are `"create"` (image, kept so nothing else changes), `"audio"`, `"text"` and `"download"`. `Header` adds two buttons with the same classes between "Create Image" and "Downloaded". `Layout` renders `SearchBar kind={…}`, the page's settings panel (`SettingsPanel`, `AudioSettingsPanel` or `TextSettingsPanel`) and `ImagePresets kind={…}` for the three create routes. `WelcomeMessage` shows the greeting for every route except `"download"`. The new panels use the existing local `Label` pattern and the `from-field` class.

## Risks / Trade-offs

- [Text answers from larger or reasoning models can take longer than the default 10 s timeout, and would show "Unable to load!"] → The batch continues with the next answer, and `VITE_POLLINATIONS_TIMEOUT_INTERVAL` applies to all kinds. AGENTS.md will suggest a value of at least 30000 when using text. A separate per-kind timeout can come later without changing the specs.
- [The prompt goes in the URL path, so very long texts to speak or prompts can exceed URL limits (about 8 KB) and fail with an HTTP error] → The error shows on the card. The prompt bar is a single-line input, which keeps typical prompts short. A POST endpoint is out of scope.
- [Three pages can run batches at once (up to 3 requests every 5 s), which can hit the per-user rate limit] → A 429's `error.message` shows on the card, and the user can stop a batch. A global request queue is a non-goal.
- [The text model list is about 160 entries, so the dropdown is long] → It is acceptable for now. Grouping or search is a later change.
- [TTS models may ignore `seed`, so the same seed can give different audio] → The card still shows the seed it was requested with. The spec only promises which seed is sent.
- [Text cards in the five-column Downloaded grid are narrow] → The text scrolls inside the card, and the grid stays unchanged.
- [Refactoring `usePrompt` into `useBatch` could regress image behaviour] → Every image-generation spec scenario (stop, Enter restart, late finish, seeds) is re-checked in the running app as part of the tasks.

## Migration Plan

No data migration. Existing IndexedDB records have no `kind` and are read as images. To roll back, revert the change. Audio and text records saved meanwhile would then load as broken image cards on the old code, which the user can remove. This only matters for local use.
