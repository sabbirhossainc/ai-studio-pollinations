# Proposal

## Why

The app starts at 1024×1024, which is a 1:1 size, but no aspect-ratio preset is shown as selected because the preset lookup only matches the 1:1 preset's own size (1080×1080). Users see a square image size with no square preset highlighted, and the ratio lock from `lock-preset-ratio` does not apply until they click a preset.

## What Changes

- On first load, Width and Height stay 1024×1024 and the "1:1" preset is selected, so typing either field keeps the square ratio straight away.
- Nothing else about presets changes: clicking "1:1" right after start unselects it (it is the selected preset) and keeps 1024×1024; clicking another preset applies its size.
- Scenarios that type sizes freely now say they start with no preset selected.

Out of scope: selecting presets by ratio for sizes the user types later (for example, 1280×720 highlighting 16:9).

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-settings`: "Width and height" starts with the 1:1 preset selected; its free-typing scenarios state that no preset is selected.

## Impact

- `src/Providers/PollinationsProvider.jsx`: the initial settings select `"1:1"`.
- No API, storage or dependency changes.
