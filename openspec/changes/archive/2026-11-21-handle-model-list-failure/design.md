# Design

## Context

See proposal.md (Why). Today `SettingsPanel` calls `toast.error(error.message, { toastId: error.message })` in its render body whenever `useModels` reports an error, so every re-render after the toast has closed raises it again. Submitting without a model reaches `usePrompt.handleGenerateImages`, which aborts the previous batch, clears `imagesData`, then stops because `generateImageURL` returns `null`.

## Goals / Non-Goals

**Goals:** one notification per failed load; a submit without a model changes nothing on screen except its own notification.

**Non-Goals:** retrying the model list automatically or from a button; showing the message inside the dropdown.

## Decisions

### 1. The notification belongs to the load, not the render

`useModels` raises `toast.error(message, { toastId: "models-failed" })` in its `catch`, next to `setError`. `SettingsPanel` keeps reading `error` to leave the dropdown empty but no longer calls `toast`. In development, React StrictMode runs the load effect twice, so a failure can produce two calls; the fixed `toastId` makes the second a no-op while the first is on screen.

*Alternative:* a `useEffect` in `SettingsPanel` keyed on `error`. Rejected: the panel unmounts on the Downloaded page and would raise the toast again each time the user returns to the create page.

### 2. Check for a model before cancelling anything

`handleGenerateImages` returns early when `args.model` is empty, before it aborts the previous batch or clears `imagesData`, and raises `toast.error(NO_MODEL_MESSAGE, { toastId: "no-model" })`. Checking there (rather than in `SearchBar`) covers both Enter and the arrow button, because both call it, and keeps the "submittable settings" rule in one place that a later change (size limits) can extend.

## Risks / Trade-offs

- [A model list that loads but is empty] → Same as a failure for submitting: no model is selected, so the "No model available" message appears. Accepted.
