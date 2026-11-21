# Tasks

No `design.md`: this change only reshapes one hook's data and one dropdown, so the spec is enough. Verification is `npm run lint`, `npm run build` and a server-side render of `SettingsPanel` with the real React (no image generation, so no Pollinations balance is spent).

## 1. Model list with titles

- [x] 1.1 In `src/hooks/useModels.js`, map each free image model to `{ name, title }`, using `name` when `title` is missing. In `src/Providers/PollinationsProvider.jsx`, set the default model to the first model's `name`. Verify `npm run lint` passes and `grep -n "models?.at(0)" src/Providers/PollinationsProvider.jsx` shows it reads `.name`.

## 2. Dropdown

- [x] 2.1 In `src/components/SettingsPanel.jsx`, render each option with `value={model.name}` and the label `model.title`, keyed by `model.name`, and remove the `capitalizeFirstLetter` import. Verify with a server-side render that "Z-Image Turbo" is the label of `tongyi-mai/z-image-turbo`, that `community/MarcosFRG/phoenix-1.0` is the selected value when it is the setting, and that a model without a title shows its name. Then run `npm run lint` and `npm run build`.

## 3. Docs

- [x] 3.1 Update `AGENTS.md`: `useModels` maps models to `{ name, title }`, and the dropdown shows the title and sends the name. Verify `AGENTS.md` no longer says that `useModels` maps models to `name` only.

## Workflow follow-up

- Archive the change after review so the `image-generation` main spec picks up the updated requirement.
