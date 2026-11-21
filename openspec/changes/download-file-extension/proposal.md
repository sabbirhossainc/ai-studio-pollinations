# Proposal

## Why

Every downloaded image is saved with a `.png` extension, but the image API returns JPEG, PNG or SVG depending on the model, so most files are saved with the wrong extension. Some programs then refuse to open them or show the wrong type. (Follow-up 1 of `specify-current-behavior`.)

## What Changes

- The saved file's extension matches the image's type: `.jpg` for JPEG, `.png` for PNG, `.svg` for SVG and `.webp` for WebP. An unknown or missing type falls back to `.png`.
- This applies to result cards and to Downloaded page cards, including images kept from earlier sessions.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-downloads`: "Downloading saves a file" now says the file's extension matches the image's type.

## Impact

- New `src/helpers/fileExtension.js` mapping a MIME type to an extension.
- `src/components/ImageCard.jsx`: build the file name with that extension.
- `src/Providers/PollinationsProvider.jsx`: downloads entries carry the image's `type`, taken from the stored blob, so kept images also get the right extension.
- No API, storage format or dependency changes: the stored record already contains the blob, and its `type` is read from it.
