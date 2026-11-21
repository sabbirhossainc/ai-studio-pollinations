# Tasks

No `design.md`: the only change is the initial `ratio` value, and the spec covers its effects. Verification uses the mini hook runner, the generation harness and server-side renders from earlier changes. No images are generated.

## 1. Default preset

- [x] 1.1 In `src/Providers/PollinationsProvider.jsx`, start `settings.ratio` at `"1:1"`, keeping width and height at "1024". Verify with the mini hook runner that on start the size is 1024×1024 with "1:1" selected, that changing Width to 800 makes Height 800 with "1:1" still selected, that clicking "1:1" right after start unselects it and keeps 1024×1024, and that clicking "16:9" right after start applies 1920×1080. Update the earlier checks that expected no preset at start, and make the free-typing checks unselect first. Run all earlier suites, `npm run lint` and `npm run build`.

## 2. Docs

- [x] 2.1 Update `AGENTS.md` to say the app starts at 1024×1024 with the 1:1 preset selected. Verify `AGENTS.md` states it.

## Workflow follow-up

- Archive the change so `image-settings` picks up the updated requirement.
