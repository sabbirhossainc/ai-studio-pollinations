# Design

## Context

See proposal.md (Why). The relevant code today:

- `generateImageURL({ prompt, model, width, height })` picks `Math.floor(Math.random() * 1000000)` itself, so the caller never knows an image's seed.
- `settings` is `{ prompt, model, width, height, ratio }`. `settings.prompt` is written by `SearchBar` and by every branch of `handleChange`/`handleClick`, but never read: `usePrompt` takes the prompt as the second argument of `handleGenerateImages`.
- `handleChange` runs `value.toLowerCase()` on every input. The model `<select>` is uncontrolled, and its option values are `capitalizeFirstLetter(model)`. Together these change the name of any model with capital letters.
- The Seed `<input type="number">` is `disabled` and not bound to state.
- `ImageCard` is shared by the Result grid and the Downloaded page and receives the image item (`{ id, image, alt, isLoading, error, errorMsz, size }`).

## Goals / Non-Goals

**Goals:**
- The seed is chosen once per batch in `usePrompt` and stored on each image item, so the URL and the card show the same value.
- One submit path shared by Enter and the arrow button.

**Non-Goals:**
- Persisting the seed or settings across reloads.
- Changing the Downloaded page beyond what `ImageCard` shows for every item.

## Decisions

### 1. Seed is a string in settings

`settings.seed` holds `""` (random) or a string of 1 to 9 digits, like `width` and `height` already do. `handleChange` accepts a new seed value only if it matches `/^\d{0,9}$/` and otherwise leaves the state unchanged.

The input becomes `type="text"` with `inputMode="numeric"` and `value={settings.seed}`. With `type="number"`, the browser accepts `-`, `.` and `e`, and reports partial input like `"1e"` as `""`, so a controlled number input cannot reject those characters reliably. A text input with `inputMode="numeric"` still opens the numeric keypad on phones.

*Alternative:* store a number or `null`. Rejected because an empty field and partially typed values are easier to keep in sync with the input as strings, and `width`/`height` already work this way.

### 2. Seeds are decided per batch in `usePrompt`

At the start of `runBatch`:

```
const base = args.seed === "" ? Math.floor(Math.random() * 1000000) : Number(args.seed)
// image i uses base + i
```

`generateImageURL` takes `seed` as an argument instead of generating it. Each image item gains `seed`, set when its placeholder is added, so loading, loaded and error cards all have it.

The random base keeps the old range (below 1,000,000). The maximum typed value, 999,999,999, plus 8 stays below 2³¹, in case the API stores seeds as 32-bit integers.

*Alternative:* random seed per image when the field is empty. Rejected: typing the first card's seed would then reproduce only that one image, not the batch.

### 3. One submit function in `SearchBar`

`submit()` calls `handleGenerateImages(settings, text)` when `text` is non-empty. `onKeyDown` calls it on Enter, and the arrow button's `onClick` calls it. Both stop calling `setSettings`, and `prompt` is removed from the initial settings and from every `handleChange`/`handleClick` branch.

### 4. Settings values are stored as typed

`handleChange` stores `value` unchanged (no `toLowerCase`). The model `<select>` becomes controlled with `value={settings.model}`, and each `<option>` uses the raw model name as `value`. `capitalizeFirstLetter` stays for the visible label only.

### 5. Seed label on the card

`ImageCard` renders a small `Seed <n>` label in the top-left corner in all three states (loading, error, loaded), using Tailwind utility classes consistent with the existing card styles. The download icon stays bottom-right. Items without `seed` (none exist after this change, since downloads are kept only in memory) render no label.

## Risks / Trade-offs

- [Some models may ignore the seed or not be deterministic] → The same seed then gives a different image. The spec only promises the same seeds are requested. The card label still lets the user see what was sent.
- [Pollinations may serve a repeated request from cache (`X-Cache: HIT` was seen on the old API)] → Fine for reproducibility. Whether a cache hit is billed is unknown.
- [Removing `settings.prompt` changes the context value] → Only `SearchBar` writes it and nothing reads it. A `grep` for `settings.prompt` and `prompt: ""` confirms there are no other users.
