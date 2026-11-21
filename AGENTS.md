# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project

AI Studio: a Vite + React 19 single-page app that generates images from text prompts with the Pollinations AI REST API and lets users download them. It was built as an assignment, and these constraints still apply:

- JavaScript only: no TypeScript.
- No React Router. Pages are switched with a `route` state value (`"create"` / `"download"`).
- No Axios. Use `fetch`.
- Keep the provided Tailwind HTML template's markup and classes as they are.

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

- `VITE_POLLINATIONS_BASE_URL`: `https://gen.pollinations.ai`. Model list: `GET /image/models` (no auth; returns objects, and `useModels` keeps `category === "image"` with `!paid_only` and maps them to `{ name, title }`, using `name` when `title` is missing; the dropdown shows `title` and sends `name` unchanged). Image: `GET /image/<encoded prompt>?model=&width=&height=&seed=&nologo=true`.
- `VITE_POLLINATIONS_TIMEOUT_INTERVAL`: per-image request timeout in ms (falls back to `10000` when missing or invalid).
- `VITE_POLLINATIONS_API_KEY`: Pollinations `sk_` secret key, sent as `Authorization: Bearer`. Without it every image request returns 401. Because it is a `VITE_` variable it is bundled into the client, so this setup is for local use only, not a public deploy. `pk_` keys are rejected for generation.

Failed image requests show the API's own `error.message` on the card (Pollinations errors are `{ status, success: false, error: { code, message } }`).

## Architecture

One context holds all app state. There is no store library.

- `src/Providers/PollinationsProvider.jsx` owns the state: `settings` (`model`, `width`, `height`, `seed`, `ratio`; values are stored as typed, and `seed` is `""` or 1–9 digits), `imagesData` (the current results), `downloads` (with `addDownload` and `removeDownload`), and the search `text`. It also exposes `handleChange` (settings inputs) and `handleClick` (aspect-ratio presets). Components read all of this with `useContext(PollinationsContext)` from `src/contexts`.
- `src/hooks/useModels.js` fetches the model list on mount (twice in development, because of StrictMode). The provider uses the first model as the default. If the load fails, `useModels` raises the error toast itself, once per failed load (`toastId: "models-failed"`); `SettingsPanel` only reads `error` to leave the dropdown empty and never raises toasts while rendering.
- `src/hooks/usePrompt.js` runs generation. `handleGenerateImages(settings, promptText)` generates 9 images **one after another**. It picks one base seed per batch (`settings.seed`, or a random integer below 1,000,000 when it is `""`), and image `i` uses `base + i`, so the same prompt, settings and seed request the same 9 seeds. The seed is passed to `helpers/generateImageURL` and stored on the item as `seed`, which `ImageCard` shows. For each image it fetches the blob, stores an object URL on the item, then waits 5 s before the next image. A placeholder entry (`isLoading: true`) is appended before each fetch and replaced by `id` with either the image or `{ error: true, errorMsz }`.
- `handleGenerateImages` first checks that the settings can be submitted: with no model selected it shows "No model available…" (`toastId: "no-model"`) and returns before cancelling or clearing anything, so the grid and a running batch stay as they are. Further submit checks belong at the same early return. Only one batch runs at a time. Every other call to `handleGenerateImages` (Enter in `SearchBar`, or its button when no batch is running, even with the same text) aborts the previous batch's `AbortController`, clears `imagesData` and starts a new batch. The loop checks `signal.aborted` after every `await`, so a cancelled batch never touches the grid or shows toasts. `fetchWithTimeout(url, { signal, timeout })` aborts on either the batch signal or `VITE_POLLINATIONS_TIMEOUT_INTERVAL`, and `sleep(ms, signal)` resolves early on abort. A cancel ends silently, while a timeout shows "Unable to load!".
- `usePrompt` also returns `isGenerating` (true from a batch's start until it is stopped or ends; an older batch ending late never resets it for a newer one) and `stopGeneration()`, both passed through the context. `stopGeneration` aborts the batch, removes the `isLoading` card and keeps the loaded and failed ones; the stopped batch stays in `batchRef`, so its object URLs are revoked when the next batch starts. `SearchBar`'s one round button calls `stopGeneration` with a `StopIcon` (`aria-label="Stop generating"`) while `isGenerating`, and `submit` with the `ArrowIcon` otherwise. It is purple while generating or when the input has text. Enter always calls `submit`, so it restarts a running batch.
- When a batch is replaced, all of its object URLs are revoked. Loaded items also carry their `blob`, so a download can make its own copy.
- `src/components/Layout.jsx` holds the `route` state. It always renders `Header`, `WelcomeMessage` and `ImagePresets`, plus `SearchBar` and `SettingsPanel` when `route === "create"`. `ImagePresets` shows `imagesData` on the create page and `downloads` on the download page, using the same `ImageCard` for both.
- `ImageCard` triggers the download through a temporary `<a download>` (`helpers/imgDownloader`), naming the file `<alt>` plus the extension for the image's type (`helpers/fileExtension`: `.jpg`, `.png`, `.svg`, `.webp`, falling back to `.png`; result items read `blob.type`, downloads entries their `type`), and calls the provider's `addDownload(item)`. On the Downloaded page `ImagePresets` passes `onRemove`, which shows a "×" button that calls `removeDownload(id)`. Cards are keyed by `id`.
- Downloads persist in IndexedDB (database `ai-studio`, store `downloads`, keyed by `id`) through `helpers/downloadStore` (`loadDownloads`, `saveDownload`, `deleteDownload`). Records are `{ id, blob, alt, seed, size, savedAt }`; downloads entries add `type` (from the blob) and their own `image` URL. Each downloads entry has its own object URL made from the stored blob, never the result card's URL. On mount the provider loads the records and combines them with downloads made meanwhile using `helpers/mergeDownloads` (saved first, in `savedAt` order, one entry per `id`). If IndexedDB is unavailable or a write fails, downloads still work for the session and a one-time warning toast says they won't be kept after a reload.
- Aspect-ratio presets come from one table, `ASPECT_PRESETS` in `src/const` (`1:1` = 1080×1080, `16:9` = 1920×1080, `4:3` = 1440×1080, `3:2` = 1620×1080, sizes as strings). The provider's `handleClick(label)`, `helpers/getResolutionName` (size → label) and the `SettingsPanel` buttons all read it, so a preset is added or changed in that one place. A selected preset locks its ratio: typing a whole number into Width or Height recalculates the other side with `helpers/keepRatio` (rounded, not clamped to the limits), and the preset stays selected. Clicking the selected preset again unselects it; with none selected, typing changes only that field, and an exact preset size selects (and locks) that preset. Width and Height share one column of the panel. The app starts at 1024×1024 with the 1:1 preset selected (`ratio: "1:1"` in the initial settings), so the square ratio is locked from the first edit; clicking 1:1 unselects it and keeps 1024×1024.
- Width and Height must each be a whole number from 64 to 2048 (`helpers/validateSize`: `SIZE_MIN`, `SIZE_MAX`, `sizeError(name, value)`; the limits are the app's own, as the API documents none for the free models). `SettingsPanel` shows the message below the field, and `handleGenerateImages` refuses to start with an invalid size ("Fix Width and Height (64–2048) before generating.", `toastId: "invalid-size"`) at the same early return as the model check.
- Each of `components/`, `helpers/`, `hooks/`, `Providers/` and `const/` re-exports its contents from an `index.js` barrel. Add new modules to the barrel and import from the folder.
- Styling uses Tailwind v4 through `@tailwindcss/vite`. There is no Tailwind config file. The custom utility classes `from-field` and `center` are defined in `src/index.css`. Toasts come from `react-toastify`, with the `ToastContainer` in `App.jsx`.

## Known quirks (check before changing related code)

- `ImagePresets` contains a leftover `console.log`.

## OpenSpec

Change proposals live under `openspec/` (schema `spec-driven`, configured in `openspec/config.yaml`). Main specs are in `openspec/specs/`, and changes in progress or archived are in `openspec/changes/`. Use the OpenSpec workflows (propose, apply, archive) for feature-level changes.
