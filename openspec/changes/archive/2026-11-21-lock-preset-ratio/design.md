# Design

## Context

See proposal.md (Why). `ASPECT_PRESETS` (from `size-presets-and-limits`) holds each preset's label, width and height as strings. The provider's `setRatio(name, value)` stores the typed value and sets `ratio` to `getResolutionName("WxH")`, so any edit that breaks the exact size clears the preset. `handleClick(label)` always applies the clicked preset.

## Goals / Non-Goals

**Goals:** the selected preset decides the ratio until the user unselects it; the recalculation is a pure function that can be tested on its own.

**Non-Goals:** ratio matching for freely typed sizes; clamping a recalculated value to the 64–2048 limits.

## Decisions

### 1. The ratio comes from the preset's own size

`src/helpers/keepRatio.js` exports `keepRatio(preset, changed, value)`. When `value` is a whole number (digits only, greater than 0), it returns the other side: for `changed === "width"`, `Math.round(value × preset.height / preset.width)`, and for `"height"`, `Math.round(value × preset.width / preset.height)`, as a string. Otherwise it returns `null`, meaning "leave the other field as it is". Using the preset's width and height (1920×1080, 1440×1080, …) rather than the label avoids parsing "16:9" and keeps one source of truth.

Rounding is `Math.round`, so 3:2 at width 1000 gives 667 and the result is always a whole number the size check accepts when it is in range.

### 2. `setRatio` keeps the preset while one is selected

When `settings.ratio` names a preset, `setRatio` stores the typed value, sets the other side from `keepRatio` when it is not `null`, and keeps `ratio`. When no preset is selected, it behaves as before: it stores only the typed value and sets `ratio` from the exact-size lookup, which can select (and from then on lock) a preset.

A recalculated value outside 64–2048 (for example Width 3641 from 16:9 at Height 2048) is stored as computed, so its field shows the size message and submitting is blocked, as for a typed value. Clamping would silently change the ratio.

### 3. Clicking the selected preset unselects it

`handleClick(label)` sets `ratio` to `null` and leaves the sizes when `label === settings.ratio`; otherwise it applies the preset as today.

### 4. One column for both fields

`SettingsPanel` puts Width and Height in a single grid cell containing a two-column grid (`grid grid-cols-2 gap-2`), each field keeping its label, `aria-invalid` and message. The panel's outer grid then has four cells: Model, Seed, Size and Aspect Ratio Presets.

## Risks / Trade-offs

- [Typing digit by digit recalculates on every keystroke] → Intended: the other field follows as the user types (1 → 1, 12 → 7, 128 → 72, 1280 → 720 for 16:9). Intermediate values can be out of range and show the message until the user finishes typing.
- [Typing a preset's exact size now locks the ratio] → Matches "selected means locked"; the user can click the preset to unlock.
