# Proposal

## Why

Submitting a new prompt while a batch of images is still generating does not cancel the old batch. The second Enter clears the grid and generates nothing, a third Enter runs a second loop alongside the first, and both write into the same result grid. Requests that time out also keep downloading in the background, and the configured timeout (`VITE_POLLINATIONS_TIMEOUT_INTERVAL`) is never applied. Users who refine a prompt mid-batch end up with mixed or missing results.

## What Changes

- Every Enter press in the prompt input cancels the batch in progress (if any), clears the result grid, and starts a new batch of 9 images. This includes re-submitting the same prompt text, which acts as "regenerate".
- Cancelling stops the in-flight image request and the wait between images, and stops a cancelled batch from updating the result grid or showing toasts.
- A cancelled request ends silently. A request that exceeds the configured timeout still shows the "Unable to load!" error on its card.
- The per-image timeout now uses `VITE_POLLINATIONS_TIMEOUT_INTERVAL` and actually aborts the request.
- Images from a cancelled batch are released from memory, except images the user has already downloaded, which stay viewable on the Downloaded page.
- Changing settings (model, width, height, ratio) while a batch is running does not cancel it. The new settings apply to the next Enter press.

Out of scope: the arrow button not triggering generation, the fixed 5-second wait between images, and generating images in parallel.

## Capabilities

### New Capabilities
- `image-generation`: generating a batch of images from a prompt, including batch size, per-image loading and error states, timeouts, and how a new prompt cancels and restarts the batch in progress.

### Modified Capabilities
<!-- None: no specs exist yet. -->

## Impact

- `src/hooks/usePrompt.js`: replace the token-based guard with one `AbortController` per batch, and check for cancellation after every `await`.
- `src/helpers/fetchWithTimeout.js`: take a signal and a timeout in ms, combine them, and abort the request on either. Its only caller is `usePrompt`.
- `src/helpers/sleep.js`: accept an optional signal so the wait between images can be cancelled.
- `src/Providers/PollinationsProvider.jsx`: give the generation hook access to `downloads` so it can avoid revoking downloaded images.
- Browser support: relies on `AbortSignal.any` and `AbortSignal.timeout` (Chrome 116+, Firefox 124+, Safari 17.4+). No new dependencies.
