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

All `.env*` files are gitignored, so a fresh clone has none. Create `.env` (and put the key in `.env.local`, which overrides it) with the variables below. Vite exposes only variables that start with `VITE_`:

- `VITE_POLLINATIONS_BASE_URL`: `https://gen.pollinations.ai`. Model list: `GET /image/models` (no auth; returns objects, and `useModels` keeps `category === "image"` with `!paid_only` and maps them to `{ name, title }`, using `name` when `title` is missing; the dropdown shows `title` and sends `name` unchanged). Image: `GET /image/<encoded prompt>?model=&width=&height=&seed=&nologo=true`.
- `VITE_POLLINATIONS_TIMEOUT_INTERVAL`: per-image request timeout in ms.
- `VITE_POLLINATIONS_API_KEY`: Pollinations `sk_` secret key, set in `.env.local` only and sent as `Authorization: Bearer`. Without it every image request returns 401. Because it is a `VITE_` variable it is bundled into the client, so this setup is for local use only, not a public deploy. `pk_` keys are rejected for generation.

Failed image requests show the API's own `error.message` on the card (Pollinations errors are `{ status, success: false, error: { code, message } }`).

## Architecture

One context holds all app state. There is no store library.

- `src/Providers/PollinationsProvider.jsx` owns the state: `settings` (`model`, `width`, `height`, `seed`, `ratio`; values are stored as typed, and `seed` is `""` or 1–9 digits), `imagesData` (the current results), `downloads`, and the search `text`. It also exposes `handleChange` (settings inputs) and `handleClick` (aspect-ratio presets). Components read all of this with `useContext(PollinationsContext)` from `src/contexts`.
- `src/hooks/useModels.js` fetches the model list once on mount. The provider uses the first model as the default.
- `src/hooks/usePrompt.js` runs generation. `handleGenerateImages(settings, promptText)` generates 9 images **one after another**. It picks one base seed per batch (`settings.seed`, or a random integer below 1,000,000 when it is `""`), and image `i` uses `base + i`, so the same prompt, settings and seed request the same 9 seeds. The seed is passed to `helpers/generateImageURL` and stored on the item as `seed`, which `ImageCard` shows. For each image it fetches the blob, stores an object URL on the item, then waits 5 s before the next image. A placeholder entry (`isLoading: true`) is appended before each fetch and replaced by `id` with either the image or `{ error: true, errorMsz }`.
- Only one batch runs at a time. Every call to `handleGenerateImages` (Enter or the arrow button in `SearchBar`, even with the same text) aborts the previous batch's `AbortController`, clears `imagesData` and starts a new batch. The loop checks `signal.aborted` after every `await`, so a cancelled batch never touches the grid or shows toasts. `fetchWithTimeout(url, { signal, timeout })` aborts on either the batch signal or `VITE_POLLINATIONS_TIMEOUT_INTERVAL`, and `sleep(ms, signal)` resolves early on abort. A cancel ends silently, while a timeout shows "Unable to load!".
- When a batch is replaced, its object URLs are revoked, except those of items in `downloads` (the provider passes a `downloadsRef`), so the Downloaded page keeps working. Downloaded items share the same object URL as their result card.
- `src/components/Layout.jsx` holds the `route` state. It always renders `Header`, `WelcomeMessage` and `ImagePresets`, plus `SearchBar` and `SettingsPanel` when `route === "create"`. `ImagePresets` shows `imagesData` on the create page and `downloads` on the download page, using the same `ImageCard` for both.
- `ImageCard` triggers the download through a temporary `<a download>` (`helpers/imgDownloader`) and adds the item to `downloads` if its `id` isn't already there.
- Aspect-ratio presets: the constants in `src/const` (`"1.1"`, `"16.9"`, `"4.3"`, `"3.2"`) map to fixed resolutions in the provider's `handleClick`, and back again in `helpers/getResolutionName`. When adding a preset, update both places.
- Each of `components/`, `helpers/`, `hooks/`, `Providers/` and `const/` re-exports its contents from an `index.js` barrel. Add new modules to the barrel and import from the folder.
- Styling uses Tailwind v4 through `@tailwindcss/vite`. There is no Tailwind config file. The custom utility classes `from-field` and `center` are defined in `src/index.css`. Toasts come from `react-toastify`, with the `ToastContainer` in `App.jsx`.

## Known quirks (check before changing related code)

- `ImagePresets` contains a leftover `console.log`.

## OpenSpec

Change proposals live under `openspec/` (schema `spec-driven`, configured in `openspec/config.yaml`). Main specs are in `openspec/specs/`, and changes in progress or archived are in `openspec/changes/`. Use the OpenSpec workflows (propose, apply, archive) for feature-level changes.
