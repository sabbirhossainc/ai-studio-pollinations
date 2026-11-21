# Tasks

The project has no test framework. Verification is `npm run lint` plus manual checks in `npm run dev` with the browser DevTools Network panel open (throttling to "Slow 4G" makes in-flight requests easy to catch).

## 1. Cancellable helpers

- [x] 1.1 Change `src/helpers/fetchWithTimeout.js` to `fetchWithTimeout(url, { signal, timeout })`, combining the optional signal with `AbortSignal.timeout(timeout)` via `AbortSignal.any` and passing it to `fetch` (design decision 2). Verify `npm run lint` passes and the only caller (`usePrompt`) is listed by `grep -rn fetchWithTimeout src`.
- [x] 1.2 Change `src/helpers/sleep.js` to `sleep(ms, signal)` so it resolves early when the signal aborts and keeps working without a signal (design decision 3). Verify `npm run lint` passes and existing `sleep(ms)` calls are unchanged.

## 2. One batch at a time in `usePrompt`

- [x] 2.1 Replace `tokenRef`/`isNewToken` in `src/hooks/usePrompt.js` with `batchRef` holding an `AbortController`. `handleGenerateImages` aborts the previous controller, creates a new one, calls `setImagesData([])`, then starts the loop (design decisions 1 and 5). Verify in the browser: pressing Enter on a new prompt mid-batch shows the Network panel's in-flight image request as "(canceled)" and the grid restarts with the new prompt.
- [x] 2.2 Check `signal.aborted` after every `await` in the loop and before every `setImagesData` and `toast` call, and return silently when it is set. Pass the batch signal and the timeout (`Number(VITE_POLLINATIONS_TIMEOUT_INTERVAL) || 10000`) to `fetchWithTimeout`, and the batch signal to `sleep`. Verify: pressing Enter three times quickly leaves only the last prompt's cards in the grid and no success toasts from earlier prompts.
- [x] 2.3 Write results by item `id` instead of array index, and show "Unable to load!" only when the request ended and the batch signal is not aborted. Verify: with `VITE_POLLINATIONS_TIMEOUT_INTERVAL` temporarily set to `1000`, cards show "Unable to load!" and the batch moves on. With it restored, cancelled cards never show an error.
- [x] 2.4 Abort `batchRef.current` in an unmount cleanup effect. Verify `npm run lint` passes with no `react-hooks` warnings.

## 3. Object URL cleanup that keeps downloads working

- [x] 3.1 Keep a `downloadsRef` in `src/Providers/PollinationsProvider.jsx` that always holds the current `downloads`, and pass it to `usePrompt` (design decision 4). Verify `npm run lint` passes.
- [x] 3.2 Track the object URLs each batch creates, and when a new Enter replaces that batch, revoke every URL not used by an item in `downloadsRef.current` (matched by `id`). Verify in the browser: download one image from a batch, press Enter with a new prompt, open the Downloaded page and confirm the downloaded image still shows. Then confirm a non-downloaded URL from the old batch no longer loads when opened in a new tab.

## 4. Docs and integration check

- [x] 4.1 Update the "Known quirks" section of `AGENTS.md`: remove the `fetchWithTimeout` argument bug and the overlapping-batch item, and describe the new cancel-on-Enter behaviour in the `usePrompt` architecture bullet. Verify that `AGENTS.md` no longer mentions `tokenRef` or `isNewToken`.
- [x] 4.2 Walk through every scenario in `specs/image-generation/spec.md` in the running app (new prompt mid-batch, same prompt resubmitted, rapid repeated Enter, cancel during the wait, download then new prompt, width changed mid-batch, empty Enter, slow image). Verify each one behaves as written, and run `npm run lint` and `npm run build` with no errors.

## Workflow follow-up

- Archive the change once implementation is reviewed, so `image-generation` becomes the first main spec under `openspec/specs/`.
