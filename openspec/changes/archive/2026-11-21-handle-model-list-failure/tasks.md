# Tasks

Verification uses the Node harness, the mini hook runner and server-side renders from earlier changes. No images are generated.

## 1. One notification per failed load

- [x] 1.1 Raise the model-list error notification from the `catch` in `src/hooks/useModels.js` with `toastId: "models-failed"`, and remove the render-time `toast.error` from `src/components/SettingsPanel.jsx` (design decision 1). Verify with the mini hook runner that a failed load raises exactly one "Failed to fetch models data!" notification, that re-rendering the provider and rendering `SettingsPanel` with the error raise none, and that the dropdown still has no options. Run `npm run lint`.

## 2. Submitting needs a model

- [x] 2.1 In `src/hooks/usePrompt.js`, return early from `handleGenerateImages` when `args.model` is empty, before aborting or clearing, and raise "No model available. The model list didn't load, so reload the page to try again." with `toastId: "no-model"` (design decision 2). Verify in the harness: with no model, a submit makes no image request, leaves `imagesData` (including images from an earlier batch) unchanged, does not abort a running batch, and raises that notification; with a model, the existing 26 checks still pass. Then run `npm run lint` and `npm run build`.

## 3. Docs

- [x] 3.1 Update `AGENTS.md`: the model-list notification comes from `useModels` once per failed load, and `handleGenerateImages` refuses to start without a model. Verify `AGENTS.md` describes both.

## Workflow follow-up

- Archive the change so `image-settings` and `image-generation` pick up the updated requirements.
