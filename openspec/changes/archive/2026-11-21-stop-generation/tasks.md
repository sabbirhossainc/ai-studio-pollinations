# Tasks

## 1. Batch state and stop in usePrompt

- [x] 1.1 Add `isGenerating` state to `src/hooks/usePrompt.js`: set it `true` in `handleGenerateImages` after the model and size checks pass, and clear it in a `finally` on the `runBatch` promise only when that batch is still `batchRef.current`; return it from the hook. Verify `npm run lint` passes and an invalid-size submit leaves it `false`.
- [x] 1.2 Add `stopGeneration()` to `usePrompt`: return early unless `batchRef.current` exists and is not aborted; otherwise abort it, remove `isLoading` items from `imagesData`, and set `isGenerating` to `false`, leaving the batch in `batchRef` so the next batch releases its object URLs. Verify by reading that a later `handleGenerateImages` still calls `releaseObjectUrls` on it.
- [x] 1.3 Expose `isGenerating` and `stopGeneration` from `PollinationsProvider` in the context value. Verify `npm run lint` passes.

## 2. Stop button in SearchBar

- [x] 2.1 Add a `StopIcon` (white filled square, same size as `ArrowIcon`) to `src/utils/svgs.jsx`. Verify it is exported and lint passes.
- [x] 2.2 In `src/components/SearchBar.jsx`, read `isGenerating` and `stopGeneration`; while generating, the button calls `stopGeneration`, shows `StopIcon` and has `aria-label="Stop generating"`, otherwise it calls `submit`, shows `ArrowIcon` and has `aria-label="Generate images"`. Use the purple background when `isGenerating || text.trim()`. Keep Enter calling `submit`. Verify lint passes and the other markup and classes are unchanged in the diff.
- [x] 2.3 Update the `usePrompt` and `SearchBar` notes in `AGENTS.md` (Architecture section) to describe `isGenerating`, `stopGeneration` and the button's two states. Verify the text matches the implementation.

## 3. Check in the running app

- [x] 3.1 Run `npm run dev` and check the spec scenarios: Stop mid-request (loaded cards kept, loading card removed, no toast), Stop during the 5 s wait, the button returns to the arrow after Stop and after all 9 images, Enter mid-batch still restarts, a new prompt after Stop clears the grid, and a kept image can be downloaded.
- [x] 3.2 Run `npm run build` and verify it succeeds.

## Workflow follow-up

- Archive the change once the checks pass.
