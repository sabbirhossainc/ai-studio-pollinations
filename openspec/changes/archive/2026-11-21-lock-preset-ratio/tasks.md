# Tasks

Verification uses the Node harness, the mini hook runner and server-side renders from earlier changes. No images are generated.

## 1. Keeping the ratio

- [x] 1.1 Add `src/helpers/keepRatio.js` (design decision 1) and export it. Verify in the Node harness: 16:9 width 1280 gives height "720", 4:3 height 600 gives width "800", 3:2 width 1000 gives "667", 1:1 width 512 gives "512", and "", "12.5", "0", "-5" and "1e3" give `null`.
- [x] 1.2 In `src/Providers/PollinationsProvider.jsx`, make `setRatio` keep the selected preset's ratio and `handleClick` unselect the selected preset (design decisions 2 and 3). Verify with the mini hook runner every scenario of "Aspect-ratio presets", "Typed sizes select a matching preset" and "A selected preset keeps its ratio", including that clearing Width with 16:9 selected leaves Height and the preset, and that free typing with no preset changes only that field. Update the earlier preset checks that expected an edit to clear the preset. Run `npm run lint`.

## 2. One column

- [x] 2.1 In `src/components/SettingsPanel.jsx`, put Width and Height side by side in one grid cell (design decision 4). Verify with a server-side render that both inputs are inside the same cell, the panel's outer grid has four cells, each field keeps its message and `aria-invalid`, and the preset buttons still render. Then run `npm run lint` and `npm run build`.

## 3. Docs

- [x] 3.1 Update `AGENTS.md`: a selected preset keeps its ratio while typing and clicking it again unselects it, and Width/Height share one column. Verify `AGENTS.md` describes both.

## Workflow follow-up

- Archive the change so `image-settings` picks up the updated requirements.
