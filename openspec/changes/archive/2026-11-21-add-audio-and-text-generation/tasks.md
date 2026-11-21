# Tasks

The project has no test framework, so each task is verified with `npm run lint`, by reading the code, or in the running app (`npm run dev` with a valid `sk_` key in `.env.local`).

## 1. Shared batch engine (image behaviour unchanged)

- [x] 1.1 Create `src/hooks/useBatch.js` from the loop in `usePrompt.js` (design §1): `batchRef`, abort on unmount, the base-seed rule, placeholder cards carrying `seed` and `kind`, `fetchWithTimeout` with `AUTH_HEADERS`, `readErrorMessage`, "Unable to load!" on timeout, the 5 s `sleep`, the success toast, `signal.aborted` after every await, `releaseObjectUrls` on replace, the late-finish guard and `stop()`. It takes `{ count, buildUrl, readResult }`, where `readResult` returns card fields plus an optional `objectUrl`. Add it to `src/hooks/index.js`. Verify `npm run lint` passes.
- [x] 1.2 Rewrite `usePrompt` as a wrapper over `useBatch` with `count: 9`, `generateImageURL` and an image `readResult` (`{ image, blob, size }`). Keep its no-model and invalid-size checks before `start` and its returned names (`handleGenerateImages`, `isGenerating`, `stopGeneration`). Verify lint passes and the provider needs no change for images.
- [x] 1.3 In the running app, re-check the image-generation scenarios: 9 images with seeds N…N+8, error card shows the API message, Stop mid-request and during the wait, Enter restarts, rapid Enter keeps only the last batch, and the no-model and invalid-size checks leave the grid unchanged.
- [x] 1.4 Update the `usePrompt` notes in `AGENTS.md` (Architecture) to describe `useBatch` and the image wrapper. Verify the text matches the code.

## 2. Model lists, settings and URL builders

- [x] 2.1 Generalise `useModels(path, toModels, { toastId, message })` (design §3). The image call passes today's filter, `"models-failed"` and "Failed to fetch models data!". Verify lint passes and the image dropdown still lists the free image models by title.
- [x] 2.2 Move `SEED_PATTERN` to `src/const` and import it in the provider. Verify lint passes and the image Seed field still rejects a 10th digit.
- [x] 2.3 Add `generateAudioURL({ prompt, model, voice, seed })` (`/audio/<encoded>?model=&voice=&seed=`, `voice` left out when `""`) and `generateTextURL({ prompt, model, seed })` (`/text/<encoded>?model=&seed=`) to `src/helpers`, both returning `null` without a model or prompt, and add them to the barrel. Verify by logging one URL of each in the dev console and comparing it against the API's parameter names.
- [x] 2.4 In `PollinationsProvider`, load the audio models (free text-to-speech filter, `{ name, title, voices }`, `"audio-models-failed"`, "Failed to fetch audio models!") and the text models (`category === "text" && !paid_only`, `"text-models-failed"`, "Failed to fetch text models!"). Add `audio` state (`{ model, voice, seed }`, with a model change resetting the voice) and `text` state (`{ model, seed }`), each with its own prompt, results, `handleChange` and a `useBatch` with `count: 3` and a no-model check that shows "No model available…" (`toastId: "no-model"`). Expose them as the `audio` and `text` context objects (design §2). Verify lint passes and, in React DevTools, both objects hold their first model, and audio holds its first voice.
- [x] 2.5 Add `useCreatePage(kind)` to `src/hooks`, returning the uniform page shape and mapping the image fields for `"image"`. Verify lint passes.
- [x] 2.6 Document the audio and text endpoints, filters and toast ids in `AGENTS.md` (Environment and Architecture). Note that text needs a longer `VITE_POLLINATIONS_TIMEOUT_INTERVAL` (≥ 30000). Verify the endpoints match the URL builders.

## 3. Pages, panels and cards

- [x] 3.1 Add "Create Audio" and "Create Text" buttons with the existing classes to `Header`, between "Create Image" and "Downloaded" (routes `"audio"` and `"text"`). In `Layout`, render `SearchBar`, the page's panel and `ImagePresets` with a `kind` for each create route. Make `WelcomeMessage` show the greeting on every route except `"download"`. Verify each button switches page and is highlighted.
- [x] 3.2 Make `SearchBar` take `kind` and read `useCreatePage(kind)`, keeping its markup and classes and changing only the placeholder per kind ("Create with Prompts", "Type the text to speak", "Ask anything"). Verify the Enter and Stop behaviour on the image page is unchanged and the diff touches no classes.
- [x] 3.3 Add `AudioSettingsPanel` (Model, Voice, Seed) and `TextSettingsPanel` (Model, Seed), using the `SettingsPanel` layout, `Label` and `from-field`, with "Fetching models..." while loading and empty dropdowns on error. Verify that changing the audio model resets the voice to that model's first voice.
- [x] 3.4 Add `AudioCard` (native `<audio controls>`, voice name, seed badge, download icon not covering the controls) and `TextCard` (`whitespace-pre-wrap overflow-y-auto` in the `h-48` box, answer as a React text child, seed badge, download icon), both in `ImageCard`'s shell with its loading and error states. Add `ResultCard`, which picks the card by `kind` (default image), and use it in `ImagePresets`. Add all three to the components barrel. Verify a text answer containing `<img src=x onerror=alert(1)>` shows literally.
- [x] 3.5 Make `ImagePresets` take `kind`: show that page's results with the empty message "No Image Generated Yet!", "No Audio Generated Yet!" or "No Text Generated Yet!", and show the mixed downloads with "Nothing Downloaded Yet!". Remove its leftover `console.log`, and drop the matching entry from AGENTS.md "Known quirks". Verify the empty states on each page.
- [x] 3.6 In the running app, check the audio-generation and text-generation scenarios: 3 cards with seeds N…N+2, a clip plays, a long answer scrolls, an error card shows the API message, Stop mid-batch and during the wait, Enter restarts, and settings changes mid-batch apply to the next batch only.
- [x] 3.7 In the running app, check the page-independence scenarios: an image batch keeps running while an audio batch starts, Stop on Create Text leaves the image batch running, and each page keeps its prompt and results across page switches.
- [x] 3.8 Update `AGENTS.md` (Project, Architecture: `Layout`, `Header`, `SearchBar`, cards, routes) for the new pages. Verify the route values and component names match the code.

## 4. Downloads for audio and text

- [x] 4.1 Extend `fileExtension(type, kind)` with the audio types and `text/plain` → `.txt`, with the per-kind fallback (design §6). Update the image call sites. Verify with a quick console check: `fileExtension("audio/mpeg", "audio") === ".mp3"`, `fileExtension("", "audio") === ".mp3"`, `fileExtension("", "text") === ".txt"` and `fileExtension("", "image") === ".png"`.
- [x] 4.2 Store `kind` (and `voice` for audio) in `addDownload` records and build entries by kind in `toDownloadEntry`: image `image` URL, audio `audio` URL plus `voice`, text `text` from `blob.text()`. Load the entries with `Promise.all`, treat records with no `kind` as images, and revoke `entry.image ?? entry.audio` in `removeDownload`. Verify that an image kept before the change still shows after a reload.
- [x] 4.3 Wire the download buttons on `AudioCard` and `TextCard`: `imgDownloader` with a `<alt><extension>` name, the size toast and `addDownload`. Text uses a temporary object URL made from the blob (or from `new Blob([text])` on Downloaded entries) and revokes it after the click. Verify the saved `.mp3` plays and the `.txt` holds the answer as UTF-8.
- [x] 4.4 In the running app, check the image-downloads scenarios: download a clip and an answer, download the same item twice (one entry), reload (clip plays, "Seed 42" and voice shown, no API request in the Network tab), download again after the reload (same extension), remove a clip and reload, and blocked storage (one warning toast, items kept for the session).
- [x] 4.5 Update the downloads notes in `AGENTS.md` (record shape with `kind` and `voice`, per-kind entries, `fileExtension(type, kind)`). Verify they match the code.

## 5. Integration

- [x] 5.1 Run `npm run lint` and `npm run build`, and verify both succeed with no new warnings.
- [x] 5.2 Run `openspec validate add-audio-and-text-generation --strict` and verify it passes.

## Workflow follow-up

- Archive the change once the checks pass.
