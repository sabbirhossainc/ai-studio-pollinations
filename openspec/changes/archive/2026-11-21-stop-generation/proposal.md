# Proposal

## Why

A batch of 9 images takes close to a minute (each request plus a 5 s wait), and today the only way to end it early is to submit another prompt, which clears the grid and starts a new batch. Users have no way to simply stop generating and keep what has loaded so far.

## What Changes

- While a batch is running, the arrow button next to the prompt input becomes a Stop button (square icon, labelled "Stop generating" for assistive technology).
- Clicking Stop ends the running batch: no further images are requested, the card that is still loading is removed, cards that already loaded or failed stay on the grid, and no notification is shown.
- When the batch ends (stopped, or all 9 images done), the button goes back to the arrow.
- Enter in the prompt input keeps today's behaviour mid-batch: it cancels the running batch, clears the grid and starts a new one. Clicking the button mid-batch now stops instead of restarting (**BREAKING** for the "Arrow button mid-batch" scenario).
- Images kept on the grid after a stop stay downloadable, and are released from memory when the next batch replaces them, as today.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `image-generation`: adds a requirement for stopping the running batch and the button's running state; the "New prompt cancels the running batch" requirement no longer lists the arrow button as a way to restart mid-batch.

## Impact

- `src/hooks/usePrompt.js`: exposes whether a batch is running and a stop function.
- `src/Providers/PollinationsProvider.jsx`: passes both through the context.
- `src/components/SearchBar.jsx`: swaps the arrow for a Stop button while running.
- `src/utils/svgs.jsx`: new `StopIcon`.
- `AGENTS.md`: Architecture notes for `usePrompt` and `SearchBar`.
- No API, dependency or storage changes.
