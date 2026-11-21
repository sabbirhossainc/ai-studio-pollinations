# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project

AI Studio: a Vite + React 19 single-page app that generates images, speech (audio) and text from prompts with the Pollinations AI REST API and lets users download them. It was built as an assignment, and these constraints still apply:

- JavaScript only: no TypeScript.
- No React Router. Pages are switched with a `route` state value (`"create"` for images, `"audio"`, `"text"`, `"download"`).
- No Axios. Use `fetch`.
- Keep the provided Tailwind HTML template's markup and classes as they are.

Video is not offered: every Pollinations video model is `paid_only`, and the app only lists free models.

## Commands

```bash
npm install
npm run dev       # Vite dev server
npm run build     # production build to dist/
npm run preview   # serve the built dist/
npm run lint      # ESLint (flat config, eslint.config.js)
```

There is no test framework and there are no tests.

## Environment

All `.env*` files are gitignored, so a fresh clone has none. Create a single `.env.local` with all of the variables below; there is no `.env`. Vite exposes only variables that start with `VITE_`:

- `VITE_POLLINATIONS_BASE_URL`: `https://gen.pollinations.ai`. Model lists need no auth and return objects; every dropdown shows `title` (or `name` when it is missing) and sends `name` unchanged.
  - Image: `GET /image/models`, keeping `category === "image"` with `!paid_only` as `{ name, title }`. Generation: `GET /image/<encoded prompt>?model=&width=&height=&seed=&nologo=true`.
  - Audio: `GET /audio/models`, keeping free text-to-speech models (`category === "audio"`, `!paid_only`, `input_modalities` has `"text"`, `output_modalities` has `"audio"`; transcription models are dropped) as `{ name, title, voices }`. Generation: `GET /audio/<encoded text>?model=&voice=&seed=` (`voice` left out when the model has none; the API returns mp3 by default).
  - Text: `GET /text/models`, keeping `category === "text"` with `!paid_only` (`decision` models are dropped) as `{ name, title }`. Generation: `GET /text/<encoded prompt>?model=&seed=`, which returns `text/plain`.
- `VITE_POLLINATIONS_TIMEOUT_INTERVAL`: per-request timeout in ms for every kind (falls back to `10000` when missing or invalid). Text answers from larger models can take longer, so use at least `30000` when generating text.
- `VITE_POLLINATIONS_API_KEY`: Pollinations `sk_` secret key, sent as `Authorization: Bearer`. Without it every generation request returns 401. Because it is a `VITE_` variable it is bundled into the client, so this setup is for local use only, not a public deploy. `pk_` keys are rejected for generation. A key can be limited to some categories: audio then answers 403 with an error, while text answers **200** with the refusal as the body, which the app shows as the answer. Allow the categories for the key at enter.pollinations.ai.

Failed requests show the API's own `error.message` on the card (Pollinations errors are `{ status, success: false, error: { code, message } }`).

## Architecture

One context holds all app state. There is no store library.

- `src/Providers/PollinationsProvider.jsx` owns the state. For images: `settings` (`model`, `width`, `height`, `seed`, `ratio`; values are stored as typed, and `seed` is `""` or 1–9 digits, matching `SEED_PATTERN` in `src/const`), `imagesData` (the current results), the search `text`, `handleChange` (settings inputs) and `handleClick` (aspect-ratio presets). For the other pages: `audioPage` and `textPage` (below). Shared: `downloads` (with `addDownload` and `removeDownload`). Components read all of this with `useContext(PollinationsContext)` from `src/contexts`, or through `useCreatePage`.
- `src/hooks/useModels.js` fetches one model list on mount (twice in development, because of StrictMode): `useModels(path, toModels, { toastId, message })`, defaulting to the image list. The provider uses the first model as the default. If the load fails, `useModels` raises the error toast itself, once per failed load: image `"models-failed"` ("Failed to fetch models data!"), audio `"audio-models-failed"` ("Failed to fetch audio models!"), text `"text-models-failed"` ("Failed to fetch text models!"). The settings panels only read `error` to leave their dropdowns empty and never raise toasts while rendering.
- `src/hooks/useBatch.js` is the batch engine for every kind: `useBatch(setResults, { kind, count, buildUrl(args, seed), readResult(response, args) })` returns `{ start(args), isGenerating, stop }`. `start` makes `count` requests **one after another**. It picks one base seed per batch (`args.seed`, or a random integer below 1,000,000 when it is `""`), and item `i` uses `base + i`, so the same prompt, settings and seed request the same seeds. A placeholder entry (`isLoading: true`, with `kind` and `seed`) is appended before each fetch and replaced by `id` with `readResult`'s `fields` or `{ error: true, errorMsz }`, followed by a 5 s wait before the next request. `readResult` may return an `objectUrl`, which is tracked and revoked when the batch is replaced.
- Only one batch per page runs at a time. Every `start` aborts that hook's previous batch (its `AbortController`), clears the results and starts a new batch. The loop checks `signal.aborted` after every `await`, so a cancelled batch never touches the grid or shows toasts. `fetchWithTimeout(url, { signal, timeout, headers })` aborts on either the batch signal or `VITE_POLLINATIONS_TIMEOUT_INTERVAL`, and `sleep(ms, signal)` resolves early on abort. A cancel ends silently, while a timeout shows "Unable to load!". `isGenerating` is true from a batch's start until it is stopped or ends; an older batch ending late never resets it for a newer one. `stop()` aborts the batch, removes the `isLoading` card and keeps the loaded and failed ones; the stopped batch stays in `batchRef`, so its object URLs are revoked when the next batch starts.
- `src/hooks/usePrompt.js` is the image page's wrapper over `useBatch` (9 images, `helpers/generateImageURL`, result `{ image, blob, size }`). `handleGenerateImages(settings, promptText)` first checks that the settings can be submitted: with no model selected it shows "No model available…" (`NO_MODEL_MESSAGE` in `src/const`, `toastId: "no-model"`), and with an invalid size it shows the size message. Both return before cancelling or clearing anything, so the grid and a running batch stay as they are. Further submit checks belong at the same early return. It returns `handleGenerateImages`, `isGenerating` and `stopGeneration`, all passed through the context.
- `src/hooks/useMediaPage.js` holds one audio or text page: its model list (`useModels`), settings, prompt, results and `useBatch`. It returns `{ kind, models, loading, error, settings, handleChange, prompt, setPrompt, results, generate, isGenerating, stop }`. `generate()` does the no-model check and then starts a batch. The page configs (3 results per prompt, model filters, URL builders, `readResult`) are `AUDIO_PAGE` and `TEXT_PAGE` in `src/Providers/mediaPages.js`. Audio settings are `{ model, voice, seed }`, and selecting a model (including the default when the list arrives) selects its first voice. Audio results are `{ audio: objectUrl, blob, size, voice }`. Text settings are `{ model, seed }`, and text results are `{ text, blob (text/plain), size }` with no object URL.
- `src/hooks/useCreatePage.js`: `useCreatePage(kind)` returns that same page shape for `"image"`, `"audio"` or `"text"`, mapping the image fields for `"image"`. `SearchBar`, the new panels and `ImagePresets` use it. Pages are independent: a batch on one page keeps running while another page starts, stops or restarts its own.
- Loaded items carry their `blob`, so a download can make its own copy.
- `src/components/Layout.jsx` holds the `route` state. It always renders `Header` (buttons "Create Image", "Create Audio", "Create Text", "Downloaded"), `WelcomeMessage` (the greeting on every route except `"download"`) and `ImagePresets`. On a create route it also renders `SearchBar kind` and that page's panel: `SettingsPanel` (image), `AudioSettingsPanel` (Model, Voice, Seed) or `TextSettingsPanel` (Model, Seed). `ImagePresets` shows the page's results (empty messages "No Image/Audio/Text Generated Yet!") or every download ("Nothing Downloaded Yet!"), each through `ResultCard`, which picks `ImageCard`, `AudioCard` or `TextCard` by `item.kind` (no `kind` means image).
- `SearchBar`'s one round button calls `stop` with a `StopIcon` (`aria-label="Stop generating"`) while `isGenerating`, and `submit` with the `ArrowIcon` otherwise (`aria-label` "Generate images", "Generate audio" or "Generate text"). It is purple while generating or when the input has text. Enter always calls `submit`, so it restarts a running batch. Only the placeholder differs per kind.
- `AudioCard` and `TextCard` are wrapped in `components/ui/MediaCardShell`, which has `ImageCard`'s shell (seed badge, "×" remove button, bottom-right download icon, loading and error states). `AudioCard` uses a native `<audio controls>` and shows the voice. `TextCard` shows the answer as a React text child in a scrollable `h-48` box, so markup is shown literally; never use `dangerouslySetInnerHTML` there.
- Every card downloads through `helpers/saveItemFile(item)`, which uses a temporary `<a download>` (`helpers/imgDownloader`). The file is named `<alt>` plus the extension from `helpers/fileExtension(type, kind)`: images `.jpg`, `.png`, `.svg`, `.webp` (fallback `.png`); audio `.mp3`, `.wav`, `.ogg`, `.opus`, `.aac`, `.flac` (fallback `.mp3`); text always `.txt`. Result items read `blob.type`, downloads entries their `type`. Text has no object URL of its own, so a temporary one is made and revoked after the click. Cards then call the provider's `addDownload(item)`. On the Downloaded page `ImagePresets` passes `onRemove`, which shows a "×" button that calls `removeDownload(id)`. Cards are keyed by `id`.
- Downloads persist in IndexedDB (database `ai-studio`, store `downloads`, keyed by `id`) through `helpers/downloadStore` (`loadDownloads`, `saveDownload`, `deleteDownload`). Records are `{ id, kind, blob, alt, seed, size, savedAt, voice }`; records without `kind` (saved before audio and text existed) are images, so no database version bump was needed. Downloads entries add `type` (from the blob) and, by kind, their own `image` or `audio` object URL (audio also keeps `voice`) or the `text` read back from the blob. Each entry's object URL is made from the stored blob, never the result card's URL. On mount the provider loads the records and combines them with downloads made meanwhile using `helpers/mergeDownloads` (saved first, in `savedAt` order, one entry per `id`). If IndexedDB is unavailable or a write fails, downloads still work for the session and a one-time warning toast says they won't be kept after a reload.
- Aspect-ratio presets come from one table, `ASPECT_PRESETS` in `src/const` (`1:1` = 1080×1080, `16:9` = 1920×1080, `4:3` = 1440×1080, `3:2` = 1620×1080, sizes as strings). The provider's `handleClick(label)`, `helpers/getResolutionName` (size → label) and the `SettingsPanel` buttons all read it, so a preset is added or changed in that one place. A selected preset locks its ratio: typing a whole number into Width or Height recalculates the other side with `helpers/keepRatio` (rounded, not clamped to the limits), and the preset stays selected. Clicking the selected preset again unselects it; with none selected, typing changes only that field, and an exact preset size selects (and locks) that preset. Width and Height share one column of the panel. The app starts at 1024×1024 with the 1:1 preset selected (`ratio: "1:1"` in the initial settings), so the square ratio is locked from the first edit; clicking 1:1 unselects it and keeps 1024×1024.
- Width and Height must each be a whole number from 64 to 2048 (`helpers/validateSize`: `SIZE_MIN`, `SIZE_MAX`, `sizeError(name, value)`; the limits are the app's own, as the API documents none for the free models). `SettingsPanel` shows the message below the field, and `handleGenerateImages` refuses to start with an invalid size ("Fix Width and Height (64–2048) before generating.", `toastId: "invalid-size"`) at the same early return as the model check.
- Each of `components/`, `helpers/`, `hooks/`, `Providers/` and `const/` re-exports its contents from an `index.js` barrel. Add new modules to the barrel and import from the folder. Inside `hooks/`, hooks import each other by file (for example `./useBatch`) to avoid a cycle through the barrel.
- Styling uses Tailwind v4 through `@tailwindcss/vite`. There is no Tailwind config file. The custom utility classes `from-field` and `center` are defined in `src/index.css`. Toasts come from `react-toastify`, with the `ToastContainer` in `App.jsx`.

## Known quirks (check before changing related code)

- Three create pages can run batches at the same time, and nothing paces requests across pages, so heavy use can hit Pollinations' per-user rate limit (the 429 message shows on the card).

## OpenSpec

Change proposals live under `openspec/` (schema `spec-driven`, configured in `openspec/config.yaml`). Main specs are in `openspec/specs/`, and changes in progress or archived are in `openspec/changes/`. Use the OpenSpec workflows (propose, apply, archive) for feature-level changes.
