# Design

## Context

See proposal.md (Why) for the user-facing problem. The relevant code today:

- `usePrompt.handleGenerateImages(settings, prompt)` runs a `for` loop of 9 iterations: build URL, add a placeholder, `fetchWithTimeout`, write the result into `imagesData[i]`, `sleep(5000)`.
- Overlap protection is a `tokenRef` plus an `isNewToken` flag that is computed once when a run starts and never checked again. A second run breaks out of its loop immediately and resets `tokenRef` to `null`, so the third run starts a second loop alongside the first.
- `fetchWithTimeout(url, signal, timeout = 10000)` races `fetch` against a rejecting timer. The timer does not abort the request. The caller passes the env timeout as `signal`, so the timeout is always 10 s.
- Result cards hold `blob:` object URLs. `downloads` stores the same item objects, so a downloaded card points at the same object URL as its result card.
- The settings are passed in as an argument when a run starts, so each run already uses the settings from that moment (this already matches the "settings changes do not cancel" requirement).

## Goals / Non-Goals

**Goals:**
- A single source of truth for "which batch is current", checked after every `await`.
- Real network cancellation for both cancel and timeout.
- No leaked object URLs from cancelled batches, without breaking the Downloaded page.

**Non-Goals:**
- Changing how a batch is scheduled (sequential, 5-second wait).
- Moving generation state out of the provider or adding a state library.
- Unit test infrastructure (the project has none; verification is manual, see tasks.md).

## Decisions

### 1. One `AbortController` per batch, held in a ref

`usePrompt` keeps `batchRef = useRef(null)`. `handleGenerateImages` does:

```
batchRef.current?.abort()
const controller = new AbortController()
batchRef.current = controller
run(args, controller.signal)
```

Inside the loop, the batch is current only while `!signal.aborted`. Every `setImagesData` and `toast` call is preceded by that check, because a `fetch` or `blob()` can resolve in the same tick the abort happens.

*Alternatives:* keep the token approach but compare `tokenRef.current === myToken` after each `await`. That works for ignoring stale writes but cannot stop the network request, and gives no way to cancel the wait. A generation counter has the same limitation. `AbortController` covers stopping the request, stopping the wait and checking "is this run still current" with one object.

### 2. `fetchWithTimeout(url, { signal, timeout })`

New signature with an options object, so the old positional mix-up cannot recur:

```
const timeoutSignal = AbortSignal.timeout(timeout)
const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
return fetch(url, { signal: combined })
```

The caller tells the two reasons apart by checking the batch signal, not the error type: if `batchSignal.aborted`, the run was cancelled and returns silently. Otherwise an `AbortError`/`TimeoutError` is a timeout and the card shows "Unable to load!". This avoids relying on browser differences in the error's `name` (`TimeoutError` vs `AbortError`).

The timeout value is `Number(import.meta.env.VITE_POLLINATIONS_TIMEOUT_INTERVAL) || 10000`, so a missing or invalid env value falls back to today's effective behaviour.

*Alternative:* keep `Promise.race` and add a signal. Rejected because a timed-out request would keep downloading.

### 3. Abortable `sleep(ms, signal)`

`sleep` resolves early (it does not reject) when the signal aborts, then the loop's next `signal.aborted` check returns. Resolving rather than rejecting keeps the loop free of extra `try` blocks around the wait. The existing signature `sleep(ms)` keeps working.

### 4. Object URL lifetime

Each batch keeps the object URLs it created, keyed by item `id`. When a new Enter replaces the batch, `handleGenerateImages` aborts it and revokes every one of its URLs that is not used by an item in `downloads`. The batch only creates an object URL after checking that it has not been aborted, so no URL can be created after this cleanup has run.

`usePrompt` reads `downloads` through a ref that the provider keeps up to date (`downloadsRef.current = downloads`), because the loop closure would otherwise see the `downloads` value from when the batch started.

Images from a batch that finishes normally are not revoked: they are still on screen. They are revoked when the next Enter cancels and clears that grid, using the same downloads check. So "on new Enter" is the single cleanup point, whether the previous batch is still running or finished.

*Alternative:* never revoke. Simpler, but leaks up to 9 blobs per Enter for the life of the tab. Converting downloaded items to data URLs was also considered and rejected as more memory and work for no visible gain.

### 5. Clearing the grid

`setImagesData([])` happens synchronously in `handleGenerateImages` right after aborting the old batch and before the new loop starts, so an old write can never land in the new grid (decision 1's check is a second safeguard). Placeholders are added by appending, and results are written by `id` rather than by array index, so a gap in indices can no longer produce gaps in the grid.

## Risks / Trade-offs

- [`AbortSignal.any` needs Chrome 116+, Firefox 124+, Safari 17.4+] → Acceptable for this app. If older browsers matter later, a small helper can forward two signals into one controller.
- [Revoking a URL that a downloaded card still uses would break that card] → The downloads check happens at revoke time through `downloadsRef`, and items are matched by `id`. Covered by a manual check in tasks.md.
- [React StrictMode double-invoking effects] → Not affected: generation starts from a key event, not an effect.
- [Pressing Enter quickly sends several requests that are aborted almost immediately] → Each aborted request is cheap. No debounce, so the newest Enter always wins without delay.
- [The provider unmounting mid-batch] → The provider sits at the app root and never unmounts in practice. An unmount cleanup that aborts `batchRef.current` is still added so the loop never outlives the component.
