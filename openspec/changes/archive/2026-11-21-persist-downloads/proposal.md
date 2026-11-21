# Proposal

## Why

The Downloaded page keeps its list only in React state, and each entry points at a `blob:` URL that stops working when the page closes. After a reload the page is empty, even though the user chose to keep those images. The list also only ever grows within a session, with no way to take an image off it.

## What Changes

- Downloading an image also saves a copy of it, with its details (alt text, seed, size), in the browser. The Downloaded page shows saved images again after a reload, in the order they were downloaded.
- Each card on the Downloaded page gets a remove button. Removing deletes the app's saved copy and takes the image off the page, also after a reload. It does not touch the file already saved to disk.
- If the browser cannot store images (blocked storage, private browsing limits, a full disk), downloading still saves the file and the image stays on the page for this session, and the user is told it will not be kept after a reload.
- Downloads no longer share their object URL with the result card they came from. This removes the special case in batch cleanup that skips downloaded images, without changing what the user sees.

Out of scope: keeping several open tabs in sync, a limit on the number of saved images, a "clear all" action, and a confirmation before removing.

## Capabilities

### New Capabilities
- `image-downloads`: the Downloaded page's list of images, including saving them across reloads, removing them, and what happens when the browser cannot store them.

### Modified Capabilities
<!-- None: image-generation's "Downloaded images survive cancellation" requirement still holds as written. -->

## Impact

- New `src/helpers/downloadStore.js`: a small wrapper around the browser's IndexedDB (no new dependency).
- `src/Providers/PollinationsProvider.jsx`: load saved downloads on start, and expose `addDownload` and `removeDownload` instead of `setDownloads`. `downloadsRef` is removed.
- `src/hooks/usePrompt.js`: keep each image's `blob` on its item, and revoke every URL of a replaced batch.
- `src/components/ImageCard.jsx` and `src/components/ImagePresets.jsx`: use `addDownload`, show a remove button on Downloaded page cards, and key cards by `id`.
