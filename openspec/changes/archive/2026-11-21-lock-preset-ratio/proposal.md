# Proposal

## Why

Selecting an aspect-ratio preset sets Width and Height once, but the next edit to either field silently drops the preset: typing a new width leaves the old height, so the image is no longer the chosen ratio. Users who pick 16:9 and then want it wider or smaller have to work out the matching height themselves. Width and Height also take two of the panel's columns, although they are one setting.

## What Changes

- While a preset is selected, typing a whole-number Width recalculates Height to keep the preset's ratio (and typing Height recalculates Width), rounded to the nearest whole pixel. The preset stays selected.
- Clicking the selected preset again unselects it, so Width and Height can be typed freely. Clicking another preset switches to it, as today.
- With no preset selected, typing a preset's exact size still selects that preset (and from then on keeps its ratio).
- Width and Height are shown side by side in one column of the Advanced Settings panel, each with its own message.

Out of scope: matching presets by ratio for freely typed sizes (for example, 1280×720 highlighting 16:9), and adding presets.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-settings`: "Width and height" (shown together in one column), "Aspect-ratio presets" (clicking the selected preset unselects it), and "Typed sizes select a matching preset" (now only while no preset is selected); adds "A selected preset keeps its ratio".

## Impact

- `src/Providers/PollinationsProvider.jsx`: `setRatio` keeps the selected preset's ratio; `handleClick` unselects the selected preset.
- New `src/helpers/keepRatio.js` computing the other side.
- `src/components/SettingsPanel.jsx`: Width and Height in one grid cell.
- No API, storage or dependency changes. The 64–2048 limits still apply to both fields, including a recalculated one.
