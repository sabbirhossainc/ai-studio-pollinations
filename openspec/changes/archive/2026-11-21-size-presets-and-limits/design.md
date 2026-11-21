# Design

## Context

See proposal.md (Why). Presets are four label constants in `src/const` (`TRUE_SQUARE = "1.1"`, `STANDARD_WIDESCREEN = "16.9"`, `SUPER_ULTRAWIDE = "4.3"`, `WIDE_FORMAT = "3.2"`). Their sizes live twice: in the provider's `handleClick` switch (label → size) and in `helpers/getResolutionName` (size → label). Width and Height are stored as the strings the user typed and are never checked.

## Goals / Non-Goals

**Goals:** one source of truth for presets; one size check shared by the panel and the submit path.

**Non-Goals:** per-model size limits (the API documents none for the free models); clamping or auto-correcting typed values; keeping the old 4300×1000 and 2880×900 presets.

## Decisions

### 1. One preset table

`src/const/index.js` exports `ASPECT_PRESETS = [{ label: "1:1", width: "1080", height: "1080" }, { label: "16:9", width: "1920", height: "1080" }, { label: "4:3", width: "1440", height: "1080" }, { label: "3:2", width: "1620", height: "1080" }]`. `handleClick(label)` looks up the entry and sets its width, height and label as `ratio`. `getResolutionName("WxH")` returns the label of the entry with that size, or `null`. `SettingsPanel` renders one button per entry. The four old constants are removed.

Sizes stay strings, like the typed values, so a typed "1920" and a preset "1920" compare equal as they do today.

*Alternative:* keep the four constants and only change their values. Rejected: the names (`SUPER_ULTRAWIDE`, `WIDE_FORMAT`) would describe the old sizes, and the two switch statements would still need to be kept in step by hand.

### 2. One size check

`src/helpers/validateSize.js` exports `SIZE_MIN = 64`, `SIZE_MAX = 2048` and `sizeError(name, value)`, which returns `""` for a whole number in range (digits only, no sign, no decimal point, no exponent) and otherwise the message "`<Width|Height>` must be a whole number from 64 to 2048.". `SettingsPanel` shows each non-empty message below its input. `usePrompt.handleGenerateImages` checks both values next to the model check from `handle-model-list-failure` (or adds the check at the same place if that change is not applied yet): it returns early, before aborting or clearing, and raises "Fix Width and Height (64–2048) before generating." with `toastId: "invalid-size"`.

The inputs stay `type="number"` and keep accepting any typed value, so the message explains the problem instead of the browser silently dropping characters.

## Risks / Trade-offs

- [2048 may be above what some models accept] → The API then returns an error, which the card already shows. The limit can be lowered later in one place.
- [The new 4:3 and 3:2 sizes are smaller than the old presets] → Intended: they now match their labels and fit the limits.
