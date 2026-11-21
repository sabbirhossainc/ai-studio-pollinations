# Design

## Context

`usePrompt` already cancels a batch: each batch has its own `AbortController` in `batchRef`, and `runBatch` checks `signal.aborted` after every `await`, ending silently. A new prompt aborts the previous batch, revokes its object URLs and clears `imagesData`. Nothing tracks whether a batch is still running, so the UI cannot tell when to show Stop. `SearchBar` renders one button that calls `submit`, and gets everything from `PollinationsContext`.

## Goals / Non-Goals

**Goals:**
- Reuse the existing abort path, so a stopped batch ends exactly as a replaced one does (no grid writes, no toasts).
- Keep a stopped batch's loaded images on screen and downloadable.

**Non-Goals:**
- Resuming a stopped batch, or stopping a single image while the rest continue.
- A Stop control on the Downloaded page (the search bar is only rendered on the create page; leaving the page does not stop a batch, as today).

## Decisions

### `isGenerating` state lives in `usePrompt`
`usePrompt` adds `isGenerating` (React state) and `stopGeneration()`, and the provider puts both in the context value next to `handleGenerateImages`. `handleGenerateImages` sets it to `true` only after the submit checks pass, and clears it when `runBatch` settles, but only if that batch is still `batchRef.current`, so an old batch finishing late never flips the state of a newer one.
*Alternative:* derive "running" from `imagesData` (any `isLoading` card). Rejected: during the 5 s wait between images no card is loading, so the button would flicker back to the arrow.

### Stop aborts and cleans up from outside the loop
`stopGeneration()` does nothing unless the current batch exists and is not aborted. Otherwise it aborts the controller, removes the loading placeholder with `setImagesData(prev => prev.filter(item => !item.isLoading))`, and sets `isGenerating` to `false`. The loop already returns silently on abort, so it can't remove its own placeholder; doing it here keeps the "cancelled batches have no visible effect" rule intact for the loop. The grid only ever holds the current batch's cards, so the filter can't touch another batch's items.

### Stopped batch stays in `batchRef`
The aborted batch stays in `batchRef.current` so its object URLs keep backing the visible cards. The next `handleGenerateImages` already aborts (a no-op now) and calls `releaseObjectUrls` on it, so memory is released at the same point as today. Downloads have their own object URLs, so they are unaffected.

### One button, two states
`SearchBar` keeps a single `<button>` and switches `onClick` (`stopGeneration` vs `submit`), its icon (`StopIcon` vs `ArrowIcon`) and `aria-label` (`"Stop generating"` vs `"Generate images"`) on `isGenerating`. It uses the purple background whenever it is actionable (`isGenerating || text.trim()`). This keeps the template markup unchanged apart from the conditional content. Enter keeps calling `submit`, so it still restarts mid-batch.
*Alternative:* a separate Stop button next to the arrow. Rejected: adds markup to the template and two adjacent round buttons in a narrow bar.

## Risks / Trade-offs

- [Clicking the button mid-batch no longer restarts with new text] → Enter still does; the spec records the change and the icon makes the button's action visible.
- [`isGenerating` stuck `true` if `runBatch` throws unexpectedly] → clear it in a `finally` on the batch's promise, not only on the normal end of the loop.
