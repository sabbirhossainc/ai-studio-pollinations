# Proposal

## Why

AI Studio only generates images, but the same Pollinations API and the same `sk_` key also generate speech (`GET /audio/{text}`) and text (`GET /text/{prompt}`), with free models for both. Users who come to write a prompt for an image often want a voice-over or a caption too, and today they have to leave the app for it.

## What Changes

- The header gains two pages beside "Create Image": **"Create Audio"** and **"Create Text"**. "Downloaded" stays last. Pages are still switched with the `route` state (no router).
- **Create Audio**: the prompt is the text to speak. One submit makes **3 audio clips**, one after another, with seeds `base`, `base+1`, `base+2`. Each result card has an audio player, its seed, and a download button. Its settings panel has Model (the free text-to-speech models from `GET /audio/models`), Voice (the selected model's own voice list) and Seed.
- **Create Text**: the prompt is sent to a text model. One submit makes **3 answers**, one after another, with consecutive seeds. Each card shows the answer as plain text (scrollable), its seed, and a download button. Its settings panel has Model (the free text models from `GET /text/models`) and Seed.
- Audio and text batches behave like image batches: the same 5 s wait between requests, the same request timeout, Enter restarts, the round button stops, a cancelled batch leaves no trace, and the API's own error message appears on a failed card.
- Each create page keeps its own prompt, settings, results and running batch. Starting or stopping a batch on one page does not affect another page.
- The Downloaded page shows downloaded images, audio clips and text answers together, in download order. They persist in IndexedDB and can be removed as today. Audio downloads use the clip's type (`.mp3` and so on) and text downloads are saved as `.txt`. **BREAKING**: the Downloaded page's empty message changes from "No Image Downloaded Yet!" to "Nothing Downloaded Yet!".
- **Out of scope**: video. Every Pollinations video model is `paid_only`, and the app only offers free models. Also out of scope: music and sound-effect models (all paid), transcription (audio in, text out), chat history or multi-turn text, streaming text, and a system prompt or temperature for text.

## Capabilities

### New Capabilities

- `audio-generation`: the Create Audio page. Loading and choosing a free speech model and its voice, the seed, generating 3 clips per prompt, playing them on the result cards, and stopping or restarting a batch.
- `text-generation`: the Create Text page. Loading and choosing a free text model, the seed, generating 3 answers per prompt, showing them as plain text on the result cards, and stopping or restarting a batch.

### Modified Capabilities

- `app-navigation`: four header buttons instead of two, the create pages for audio and text, their empty states, the Downloaded page holding every kind, and each create page keeping its own work when the user switches pages.
- `image-downloads`: downloads cover audio clips and text answers as well as images. This covers how each kind is kept, shown and removed, the file extensions for audio and text, and the new empty message.

`image-generation` and `image-settings` do not change. The image page behaves exactly as it does today.

## Impact

- `src/hooks/usePrompt.js`: the batch loop (abort, timeout, wait, placeholder cards, object-URL release, stop) moves into a reusable hook that the image, audio and text pages all use. Image behaviour is unchanged.
- `src/hooks/useModels.js`: loads a given kind's model list (image, audio, text) with its own filter and its own toast id.
- `src/Providers/PollinationsProvider.jsx`: holds the audio and text pages' state beside the image state and exposes it through the context.
- `src/components/`: `Header` (4 buttons), `Layout` (per-route rendering), `SearchBar` (works for any create page), new `AudioSettingsPanel`, `TextSettingsPanel`, `AudioCard`, `TextCard`, and a `ResultCard` that picks the card by kind. `ImagePresets` shows the right results and the mixed downloads.
- `src/helpers/`: URL builders for audio and text, `fileExtension` for audio and text types, `downloadStore` records gain `kind`. Existing records without `kind` are read as images, so no IndexedDB version bump is needed.
- `AGENTS.md`: Project, Environment and Architecture notes.
- No new dependencies. It uses the same `VITE_POLLINATIONS_*` variables and key. All three endpoints return 401 without the key, in the same error shape the app already reads.
