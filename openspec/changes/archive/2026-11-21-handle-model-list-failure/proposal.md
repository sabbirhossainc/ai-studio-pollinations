# Proposal

## Why

When the model list fails to load, the only sign is an error notification, and that notification is raised again on every render of the settings panel, so it keeps coming back after it closes (for example while the user types a width). Submitting a prompt in that state clears the result grid and does nothing, with no explanation. (Follow-ups 3 and 5 of `specify-current-behavior`.)

## What Changes

- The model-list error notification is shown once when the load fails, not again on later re-renders.
- Submitting a non-empty prompt while no model is selected shows "No model available. The model list didn't load, so reload the page to try again." and leaves the result grid and any running batch as they are.
- The prompt-submission requirement now starts a batch only when the settings can be submitted, as `image-settings` defines. This change adds the first such condition (a model is selected); later changes can add others without touching the generation requirement again.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `image-settings`: "Model list failure" shows its notification once per failed load; adds "Submitting needs a model".
- `image-generation`: "Prompt submission starts a batch" also requires the settings to be submittable.

## Impact

- `src/hooks/useModels.js`: raise the error notification when the load fails.
- `src/components/SettingsPanel.jsx`: stop raising it during render.
- `src/hooks/usePrompt.js`: refuse to start a batch without a model, before cancelling or clearing anything.
