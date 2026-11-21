# Proposal

## Why

The Advanced Settings panel promises a "Seed (for reproducible results)" field, but it is permanently disabled and every image gets an unrelated random seed, so a result the user likes can never be regenerated. Around it, the prompt controls are inconsistent: the arrow button next to the prompt does nothing, and selecting a model whose name contains capital letters sends a lowercased, invalid model name to the API.

## What Changes

- The Seed field becomes editable and accepts a whole number from 0 to 999999999. When it holds a value, a batch's 9 images use that value plus each image's position (seed, seed+1, …, seed+8), so the same prompt, settings and seed produce the same batch again.
- When the Seed field is empty, each batch picks one random base seed and the 9 images use base, base+1, …, base+8.
- Each result card shows the seed its image was generated with, so typing the first card's seed into the field reproduces the whole batch.
- The arrow button starts a batch exactly like pressing Enter, including cancelling a batch in progress.
- Model names are sent to the API exactly as the model list provides them. Settings values are no longer lowercased.
- Remove the unused `settings.prompt` state.

Out of scope: aspect-ratio preset labels and sizes, showing model display titles in the dropdown, and guaranteeing that every model honours the seed (that depends on the model).

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-generation`: the arrow button also starts (and restarts) a batch; seeds are derived from the Seed field or a random base instead of being independent random values; the Seed field is a setting that does not cancel a running batch. Adds requirements for seed input, seed display on cards, and sending model names unchanged.

## Impact

- `src/components/SettingsPanel.jsx`: enable the Seed input and bind it to settings.
- `src/components/SearchBar.jsx`: arrow button calls the same submit path as Enter; stop writing `settings.prompt`.
- `src/components/ImageCard.jsx`: show the image's seed.
- `src/Providers/PollinationsProvider.jsx`: add `seed` to settings, remove `prompt`, stop lowercasing values in `handleChange`, validate the seed input.
- `src/hooks/usePrompt.js` and `src/helpers/generateImageURL.js`: derive each image's seed from the base and its position, and store it on the image item.
- No new dependencies, and no API or environment changes.
