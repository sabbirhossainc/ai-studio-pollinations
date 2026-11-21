# Proposal

## Why

The specs cover image generation and the Downloaded list, but not the rest of what the app already does: the two pages and how the header switches them, the Advanced Settings panel (model list, size inputs, aspect-ratio presets), and saving an image as a file. Recording that behaviour now gives later changes a baseline to change against.

## What Changes

- No code changes. This change only adds requirements that describe the app as it works today.
- New `app-navigation` spec: the two pages, header navigation and highlighting, what each page shows, and the empty-state messages.
- New `image-settings` spec: loading the model list and what happens when it fails, the default and editable width and height, the aspect-ratio presets, and how typed sizes select a preset.
- `image-downloads` gains a requirement for saving a downloaded image as a file with a notification of its size.

Where today's behaviour is questionable, the requirements are worded so they do not make it official, and it is listed below for its own change.

### Follow-ups (not part of this change)

1. Downloaded files are always named with a `.png` extension, even when the API returns JPEG or SVG.
2. The preset labels "4.3" and "3.2" read like 4:3 and 3:2, but they set 4300×1000 (about 4.3:1) and 2880×900 (3.2:1).
3. When the model list fails to load, submitting a prompt clears the result grid and does nothing, with no message.
4. Width and height are not checked: empty, zero or very large values are sent to the API, and the error appears only on the cards.
5. The model-list failure notification is raised on every render of the settings panel, so it reappears after it closes whenever the panel re-renders (for example while typing a width).

## Capabilities

### New Capabilities
- `app-navigation`: the create and Downloaded pages, switching between them from the header, and what each page shows, including empty states.
- `image-settings`: the Advanced Settings panel's model list, width and height, and aspect-ratio presets.

### Modified Capabilities
- `image-downloads`: adds the requirement that downloading saves the image as a file and reports its size.

## Impact

- Specs only: `openspec/specs/app-navigation/spec.md` and `openspec/specs/image-settings/spec.md` are created and `openspec/specs/image-downloads/spec.md` gains one requirement when the change is archived.
- No source, dependency, API or environment changes.
