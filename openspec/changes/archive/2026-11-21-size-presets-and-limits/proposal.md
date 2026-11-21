# Proposal

## Why

Two of the four aspect-ratio presets do not match their labels: "4.3" sets 4300×1000 (about 4.3:1) and "3.2" sets 2880×900 (3.2:1), while users read them as 4:3 and 3:2. Width and Height are not checked at all, so empty, zero, fractional or very large values are sent to the API and the problem only shows up as errors on the result cards. (Follow-ups 2 and 4 of `specify-current-behavior`.)

## What Changes

- The presets become real ratios with colon labels: "1:1" = 1080×1080, "16:9" = 1920×1080, "4:3" = 1440×1080, "3:2" = 1620×1080. **BREAKING** for anyone relying on the 4300×1000 and 2880×900 sizes; they can still be typed (within the new limits) — 4300 no longer can.
- Width and Height each accept a whole number from 64 to 2048. Outside that, the field shows "Width must be a whole number from 64 to 2048." (or "Height …") and submitting shows "Fix Width and Height (64–2048) before generating." without starting a batch or clearing the grid.
- The limits are this app's choice: the API documents no size limits for the free models.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-settings`: "Aspect-ratio presets" (labels and sizes), "Typed sizes select a matching preset" (scenarios use the new labels) and "Width and height" (the 64–2048 range); adds "Sizes outside the limits block a run".

## Impact

- `src/const/index.js`: one preset table (label, width, height) replacing the four label constants.
- `src/Providers/PollinationsProvider.jsx` and `src/helpers/getResolutionName.js`: read sizes from that table instead of two hand-kept switch statements.
- New `src/helpers/validateSize.js`, used by `SettingsPanel` (field messages) and `usePrompt` (blocking a run).
- `src/components/SettingsPanel.jsx`: render presets from the table and show the field messages.
