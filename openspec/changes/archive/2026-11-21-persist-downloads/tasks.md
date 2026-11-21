# Tasks

The project has no test framework. Pure logic is checked in the Node harness used by the earlier changes (with the real source bundled), and storage in the browser through DevTools > Application > IndexedDB. Downloads need generated images, which cost Pollinations balance, so the browser checks share one or two batches.

## 1. Storage and merge helpers

- [x] 1.1 Add `src/helpers/downloadStore.js` with `loadDownloads`, `saveDownload` and `deleteDownload` over IndexedDB database `ai-studio`, store `downloads` keyed by `id`, opened once, rejecting when `indexedDB` is missing or a request fails (design decision 1). Export it from `src/helpers/index.js`. Verify `npm run lint` passes and, in the Node harness with `indexedDB` undefined, all three functions reject.
- [x] 1.2 Add `src/helpers/mergeDownloads.js` (saved records in `savedAt` order first, then current entries with other ids) and export it. Verify in the Node harness: merging saved `[a, b]` with current `[c, a]` gives `[a, b, c]`, merging with an empty saved list keeps the current entries, and the result never repeats an `id`.

## 2. Downloads owned by the provider

- [x] 2.1 In `src/Providers/PollinationsProvider.jsx`, add `addDownload` and `removeDownload` and the startup load with `mergeDownloads` (design decision 2), expose them in the context instead of `setDownloads`, and remove `downloadsRef`. Verify `npm run lint` passes, `grep -rln "setDownloads\|downloadsRef" src` lists only the provider (which still uses its own `setDownloads`), and the provider has no `downloadsRef`.
- [x] 2.2 In `src/hooks/usePrompt.js`, store `blob` on each loaded item, take only `setImagesData`, and revoke every object URL of a replaced batch (design decision 3). Update the harness for the new signature and change the downloads checks to "all old-batch URLs are revoked". Verify the harness passes all checks.

## 3. Cards

- [x] 3.1 In `src/components/ImageCard.jsx`, call `addDownload(item)` after saving the file, and render a "×" remove button with `aria-label="Remove from Downloaded"` when an `onRemove` prop is given (design decision 4). In `src/components/ImagePresets.jsx`, pass `onRemove` on the Downloaded page only and key cards by `item.id`. Verify with a server-side render that Downloaded cards have the remove button and result cards do not, then run `npm run lint` and `npm run build`.

## 4. Docs and integration check

- [x] 4.1 Update `AGENTS.md`: describe the IndexedDB downloads store, `addDownload`/`removeDownload`, and that downloads have their own object URLs. Replace the bullet saying downloads share the result card's URL. Verify `AGENTS.md` no longer mentions `downloadsRef`.
- [x] 4.2 In the running app, walk through every scenario in `specs/image-downloads/spec.md`: download two images and reload (both shown in order, no image requests in the Network panel), download the same card twice, download right after a reload, remove one and reload, check result cards have no remove button, and block site storage (or use a private window) to see the "won't be kept" notification. Verify each one behaves as written and that `npm run lint` and `npm run build` pass.

## Workflow follow-up

- Archive the change after review so `image-downloads` becomes a main spec.
