# Proposal

## Why

The model dropdown shows raw API identifiers with the first letter capitalized, such as "Tongyi-mai/z-image-turbo" or "Community/scriptsnsenses-sys/phoenix-1.0:free". The model list already gives every model a readable title ("Z-Image Turbo", "Phoenix 1.0 (FREE ; CONTRIBUTOR)"), so the dropdown should show that.

## What Changes

- The model dropdown shows each model's title from the model list. A model without a title is shown by its name.
- The value sent to the API is still the model's name, unchanged.
- The dropdown no longer capitalizes model names.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-generation`: the "Model names are sent unchanged" requirement now also says what the dropdown shows (the title) while the request still uses the name.

## Impact

- `src/hooks/useModels.js`: return `{ name, title }` for each free image model instead of the name alone.
- `src/components/SettingsPanel.jsx`: label each option with the title and use the name as the value. `capitalizeFirstLetter` is no longer used there.
- `src/Providers/PollinationsProvider.jsx`: the default model becomes the first model's name.
- No API, dependency or environment changes.
