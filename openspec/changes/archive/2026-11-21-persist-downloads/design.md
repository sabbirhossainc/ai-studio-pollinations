# Design

## Context

See proposal.md (Why) and specs/image-downloads/spec.md for the required behaviour. Today:

- `downloads` is `useState([])` in `PollinationsProvider`. `ImageCard.handleDownload` saves the file through `imgDownloader(item.image)` and calls `setDownloads([...downloads, item])` unless an entry with the same `id` exists.
- Downloaded items reuse their result card's `blob:` URL. `usePrompt.releaseObjectUrls` therefore skips downloaded ids when it frees a replaced batch, reading them through `downloadsRef`.
- `usePrompt` has each image's `Blob` while loading it, but keeps only the object URL on the item.
- `ImagePresets` keys cards by array index.

## Goals / Non-Goals

**Goals:**
- Kept images come back after a reload with no image API calls.
- Each object URL has one owner: result URLs belong to their batch, download URLs to the downloads list.

**Non-Goals:**
- Syncing open tabs, limiting the number of kept images, migrating or versioning beyond this first store.
- A test framework. Pure logic is checked in the Node harness; storage is checked in the browser.

## Decisions

### 1. IndexedDB through a small helper, no dependency

`src/helpers/downloadStore.js` opens database `ai-studio` (version 1) with one object store, `downloads`, keyed by `id`. Each record is `{ id, blob, alt, seed, size, savedAt }`. The `Blob` is stored directly (IndexedDB supports it), not a data URL or `blob:` URL.

It exports three promise-returning functions: `loadDownloads()` (all records sorted by `savedAt`), `saveDownload(record)` (`put`) and `deleteDownload(id)`. The database connection is opened once and reused. Every function rejects when `indexedDB` is missing or the request or transaction fails, so callers have a single error path.

*Alternatives:* `localStorage` with data URLs, rejected for its roughly 5 MB limit and the base64 size overhead. A library such as `idb`, rejected because the three operations are small and the project avoids extra dependencies.

### 2. The provider owns the downloads list

The provider replaces `setDownloads` in the context value with:

- `addDownload(item)`: if `downloads` already has `item.id`, do nothing (the file is still saved by the caller). Otherwise create a new object URL from `item.blob`, append `{ id, alt, seed, size, image: url }` to state, then `saveDownload(...)`. If saving fails, show a warning toast once per session saying downloads will not be kept after a reload.
- `removeDownload(id)`: revoke that entry's object URL, remove it from state, call `deleteDownload(id)`, and show "Removed from Downloaded". A failed delete shows an error toast.

On mount, an effect calls `loadDownloads()`, creates an object URL for each record and merges them in with `mergeDownloads(saved, current)`: saved records first in `savedAt` order, then entries from `current` whose `id` is not among them. If loading fails, the list stays as it is and the same "won't be kept" warning is shown. The merge is a pure function in `src/helpers/mergeDownloads.js` so it can be tested in Node. A flag set in the effect's cleanup stops a late load from updating state after unmount (and StrictMode's second mount loads again without duplicates, because the merge keys by `id`).

### 3. Separate object URLs for downloads

Because `addDownload` creates its own URL from the blob, `usePrompt` can revoke every URL of a replaced batch. `releaseObjectUrls`' downloads check, its `downloads` argument and the provider's `downloadsRef` are removed. `usePrompt` stores `blob` on each loaded item next to `image`. The image-generation requirement "Downloaded images survive cancellation" keeps holding: the download's URL is not part of the batch.

Holding the `Blob` on result items keeps at most one batch of images (9 × roughly 50–120 KB) in memory longer than today, until the next batch replaces it. This is the same lifetime as their object URLs today.

### 4. Remove button only on Downloaded cards

`ImagePresets` passes `onRemove={() => removeDownload(item.id)}` to cards on the Downloaded page only, and keys all cards by `item.id`, so removing a card does not shift state onto the next one. `ImageCard` renders a small "×" button at the top right when `onRemove` is set, with `aria-label="Remove from Downloaded"`, and stops the click from reaching the card. The seed label stays top left and the download icon bottom right.

## Risks / Trade-offs

- [The browser can evict stored data under storage pressure] → Accepted. The files on disk are the user's real copy. `navigator.storage.persist()` is not requested, to avoid a permission prompt.
- [Opening the app in two tabs] → Each tab loads the store at startup and writes to it, so a download or removal in one tab shows in the other only after a reload. Out of scope.
- [IndexedDB upgrades later] → Version 1 has one store. A future change adds fields with an `onupgradeneeded` step.
- [Private browsing in some browsers rejects IndexedDB writes] → Covered by the "won't be kept" warning path.
