# Tasks

The project has no test framework. Verification is `npm run lint`, `npm run build`, the Node harness used for the previous change (the real `usePrompt` bundled with stubbed React and a mock `fetch`), and checks in `npm run dev`. Every browser generation costs Pollinations balance, so the browser checks use one or two runs each.

## 1. Settings state

- [x] 1.1 In `src/Providers/PollinationsProvider.jsx`, remove `prompt` from the initial settings and from every `handleChange`/`handleClick` branch, and add `seed: ""` (design decisions 1 and 3). Verify `grep -rn "settings.prompt\|prompt: \"\"" src` returns nothing and `npm run lint` passes.
- [x] 1.2 Make `handleChange` store values without `toLowerCase`, and accept a `seed` value only when it matches `/^\d{0,9}$/` (design decisions 1 and 4). Verify `npm run lint` passes and, in the browser, typing `-`, `.`, `e`, a letter or a 10th digit into Seed leaves the field unchanged, while clearing it leaves it empty.

## 2. Settings panel

- [x] 2.1 In `src/components/SettingsPanel.jsx`, make the Seed input editable: `type="text"`, `inputMode="numeric"`, `name="seed"`, `value={settings.seed}`, `onChange={handleChange}`, keeping the "Random" placeholder. Verify in the browser that the field accepts `42` and shows "Random" when it is empty.
- [x] 2.2 Make the model `<select>` controlled with `value={settings.model}`, using the raw model name as each option's `value` and `capitalizeFirstLetter` for the label only. Verify in the browser: selecting `community/MarcosFRG/phoenix-1.0` puts `model=community%2FMarcosFRG%2Fphoenix-1.0` in the next image request URL in the Network panel.

## 3. One submit path

- [x] 3.1 In `src/components/SearchBar.jsx`, add `submit()`, which calls `handleGenerateImages(settings, text)` when `text` is non-empty. Call it on Enter and from the arrow button, and remove the `setSettings({ prompt })` calls (design decision 3). Verify in the browser that clicking the arrow with a prompt starts a batch, clicking it mid-batch cancels the batch and restarts it, and clicking it with an empty input does nothing.

## 4. Seeds per batch

- [x] 4.1 Change `src/helpers/generateImageURL.js` to take `seed` as an argument instead of generating it. Verify `npm run lint` passes and `grep -n "Math.random" src/helpers/generateImageURL.js` returns nothing.
- [x] 4.2 In `src/hooks/usePrompt.js`, compute `base` once per batch (`Number(args.seed)`, or a random integer below 1,000,000 when the seed is `""`). Give image `i` the seed `base + i`, pass it to `generateImageURL`, and store it as `seed` on the item from its placeholder onward (design decision 2). Verify: update the harness mock and add checks that seed `42` requests seeds 42 to 50 in order, that an empty seed requests 9 consecutive seeds, and that every item's `seed` matches its request URL. Then run the harness and confirm all existing and new checks pass.

## 5. Seed on cards

- [x] 5.1 In `src/components/ImageCard.jsx`, show a `Seed <n>` label in the top-left corner while the card is loading, after it loads and after it fails, and none when the item has no `seed` (design decision 5). Verify in the browser that one run shows labels with 9 consecutive seeds, and that typing the first card's seed and resubmitting gives the same 9 labels in the same order.

## 6. Docs and integration check

- [x] 6.1 Update `AGENTS.md`: describe the seed behaviour in the `usePrompt` bullet, remove the `handleChange` lowercasing and "Only pressing Enter" items from "Known quirks", and mention `settings.seed`. Verify that `AGENTS.md` no longer mentions `toLowerCase`, the arrow button only updating the prompt, or `settings.prompt`.
- [x] 6.2 Walk through the scenarios in `specs/image-generation/spec.md` that this change adds or modifies in the running app, and run `npm run lint` and `npm run build`. Verify that every scenario behaves as written and that lint and build report no errors.

## Workflow follow-up

- Archive the change after review so the `image-generation` main spec picks up these requirements.
