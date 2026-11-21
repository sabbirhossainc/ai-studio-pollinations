# Tasks

No `design.md` and no code: this change only records current behaviour. Each task checks its spec against the app as it is, using server-side renders with the real React, the mini hook runner, and the existing harness. No images are generated, so no Pollinations balance is spent. If a scenario does not match the app, correct the scenario (or move the behaviour to the proposal's follow-ups); do not change the code in this change.

## 1. Navigation

- [x] 1.1 Check every scenario in `specs/app-navigation/spec.md` against `Layout`, `Header`, `WelcomeMessage` and `ImagePresets`: the app opens on the create page with "Create Image" highlighted, the header buttons switch pages and move the highlight, each page shows exactly the listed contents, both empty-state messages appear, and switching pages leaves the provider's state (prompt text, settings, results, a running batch) untouched. Verify each scenario passes in a render or hook-runner check.

## 2. Settings

- [x] 2.1 Check every scenario in `specs/image-settings/spec.md` against `useModels`, `SettingsPanel` and the provider's `handleChange`/`handleClick`: "Fetching models..." while loading, the first model selected when loaded, the "Failed to fetch models data!" notification and an empty dropdown on an error response, 1024×1024 with no preset at start, typed sizes reaching the image request, each preset's size and selection, and typed sizes selecting or clearing a preset. Verify each scenario passes in a render, hook-runner or harness check.

## 3. Saving files

- [x] 3.1 Check every scenario in `specs/image-downloads/spec.md` against `ImageCard` and `imgDownloader`: the saved file's name contains the prompt and the image id, the notification reads "Downloaded! (N bytes)", downloading from the Downloaded page saves again without a second entry, and loading or failed cards have no download button. Verify each scenario passes in a render or hook-runner check.

## 4. Validation

- [x] 4.1 Run `openspec validate specify-current-behavior --strict` and confirm `git status` shows no changes under `src/`. Verify validation passes and no source file changed.

## Workflow follow-up

- Archive the change so `app-navigation` and `image-settings` become main specs and `image-downloads` gains its requirement.
- Plan each item in the proposal's follow-ups as its own change.
