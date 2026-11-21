# Tasks

No `design.md`: the only decision (read the type from the image's blob, which is already stored) is recorded in the proposal. Verification uses the Node harness and mini hook runner from earlier changes; no images are generated.

## 1. Extension helper

- [x] 1.1 Add `src/helpers/fileExtension.js`, mapping `image/jpeg` to `.jpg`, `image/png` to `.png`, `image/svg+xml` to `.svg`, `image/webp` to `.webp`, and anything else (including an empty or missing type, and parameters such as `image/jpeg; charset=binary`) to `.png`. Export it from `src/helpers/index.js`. Verify in the Node harness that each of those inputs gives the expected extension, and that `npm run lint` passes.

## 2. File names

- [x] 2.1 In `src/Providers/PollinationsProvider.jsx`, give each downloads entry a `type` taken from its blob (for new downloads and for records loaded at startup). In `src/components/ImageCard.jsx`, name the file `${alt}` plus the extension for `item.blob?.type ?? item.type`. Verify with the mini hook runner: a JPEG result saves as `….jpg`, a PNG as `….png`, an SVG as `….svg`, a blob with no type as `….png`, a JPEG kept in IndexedDB and reloaded saves as `….jpg` from the Downloaded page, and the earlier file-saving checks (name contains prompt and id, size notification, one entry) still pass. Then run `npm run lint` and `npm run build`.

## 3. Docs

- [x] 3.1 Update `AGENTS.md` so the `ImageCard` bullet says the file extension comes from the image's type. Verify `AGENTS.md` no longer implies every download is a `.png`.

## Workflow follow-up

- Archive the change so `image-downloads` picks up the updated requirement.
