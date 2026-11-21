# Tasks

Verification uses the Node harness, the mini hook runner and server-side renders from earlier changes. No images are generated.

## 1. Preset table

- [x] 1.1 Replace the four label constants in `src/const/index.js` with `ASPECT_PRESETS` and rewrite the provider's `handleClick` and `src/helpers/getResolutionName.js` to use it (design decision 1). Verify with the mini hook runner that clicking each label sets 1080×1080, 1920×1080, 1440×1080 and 1620×1080 and selects it, that typing 1920×1080 selects "16:9" and 1921×1080 selects none, and that `grep -rn "TRUE_SQUARE\|STANDARD_WIDESCREEN\|SUPER_ULTRAWIDE\|WIDE_FORMAT" src` finds nothing. Run `npm run lint`.

## 2. Size check

- [x] 2.1 Add `src/helpers/validateSize.js` (design decision 2) and export it. Verify in the Node harness that `sizeError` returns `""` for "64", "1024" and "2048" and the field's message for "63", "2049", "4300", "0", "12.5", "1e3", "-5" and "".
- [x] 2.2 In `src/components/SettingsPanel.jsx`, render the preset buttons from `ASPECT_PRESETS` and show `sizeError` messages below Width and Height. Verify with a server-side render that the buttons read "1:1 16:9 4:3 3:2", the selected one is highlighted, Width "4300" shows its message and "1024" shows none.
- [x] 2.3 In `src/hooks/usePrompt.js`, block a submit when either size is invalid, before aborting or clearing, with the "Fix Width and Height (64–2048) before generating." notification (design decision 2). Verify in the harness that an invalid size makes no image request, keeps an earlier grid and a running batch, and raises the notification, and that a valid size still passes all existing checks. Then run `npm run lint` and `npm run build`.

## 3. Docs

- [x] 3.1 Update `AGENTS.md`: presets come from `ASPECT_PRESETS` (remove "When adding a preset, update both places"), and Width/Height must be whole numbers from 64 to 2048. Verify `AGENTS.md` no longer mentions the old constants or updating two places.

## Workflow follow-up

- Archive the change so `image-settings` picks up the updated requirements.
