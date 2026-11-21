# Proposal

## Why

The create pages still use the template's one-line, pill-shaped search box at the top of the page. It doesn't feel like the prompt box of a chat-style AI tool: long prompts can't span lines, earlier prompts can't be recalled, the current settings are hidden in a panel, and its fully round corners clash with the cards and panels (which themselves disagree: cards are `rounded-xl`, panels `rounded-lg`).

## What Changes

- Replace the one-line search input on Create Image, Create Audio and Create Text with a chat-style prompt bar:
  - a multi-line box that starts one line tall, grows with the text up to a maximum height, then scrolls;
  - Enter submits (as today), Shift+Enter inserts a new line, and Enter during IME composition does nothing;
  - the bar is emptied once a submit starts a batch (a refused submit keeps the text); the same prompt is resubmitted by recalling it with ArrowUp;
  - the round send/stop button sits at the bottom-right inside the box (same states, colours and accessible names as today); the magnifier icon is removed;
  - a bottom row of read-only chips showing the page's current settings (image: model, size, seed; audio: model, voice, seed; text: model, seed).
- Prompt history per create page: every submitted prompt is kept (newest first, at most 50 per page, a repeated prompt moves to the newest slot) in IndexedDB, so it survives a reload. ArrowUp/ArrowDown in the prompt bar (when the caret is on the first/last line) and two small "Previous prompt"/"Next prompt" buttons in the chip row step through it; stepping past the newest entry restores what the user was typing.
- Chat-style page layout on the create pages: greeting at the top, then the "Result" heading and grid, then the Advanced Settings panel, then the prompt bar. The settings panel and prompt bar sit at the bottom of the viewport when there are few results, and the prompt bar stays docked to the bottom of the viewport while results scroll. The Downloaded page is unchanged.
- One corner radius for every box: the prompt bar, the Advanced Settings panels and all result/download cards use `rounded-lg` (cards change from `rounded-xl`). Small inner elements (seed badges, "×" button, form fields, preset buttons, the round send button) keep their own shapes.
- IndexedDB database `ai-studio` goes from version 1 to 2 to add a `prompts` store; existing downloads are kept. If IndexedDB is unavailable, history works for the session only, with no extra toast.
- This deliberately changes the template's search-bar markup, page order and card radius, which AGENTS.md otherwise asks to keep; AGENTS.md is updated to match.

## Capabilities

### New Capabilities
- `prompt-bar`: the prompt input shared by the create pages: multi-line entry and keyboard behaviour, the send/stop button placement, the settings chips, and the per-page prompt history (recall keys and buttons, 50-entry limit, persistence).

### Modified Capabilities
- `image-generation`: "New prompt cancels the running batch" — resubmitting the same text now means recalling it from history, since the bar clears after each submit; repeated Enter on the emptied bar does nothing.
- `app-navigation`: "Create page contents" changes the order of the create page (results above the settings panel, prompt bar last and docked to the bottom), and a new requirement makes the prompt bar, panels and cards share one corner radius.

## Impact

- Code: `src/components/SearchBar.jsx` (rewritten as the prompt bar), `src/components/Layout.jsx` and `src/App.jsx` (order and bottom docking), `src/components/ImageCard.jsx` and `src/components/ui/MediaCardShell.jsx` (radius), `src/helpers/downloadStore.js` (shared DB open, version 2), new `src/helpers/promptHistoryStore.js` and `src/hooks/usePromptHistory.js` (plus barrels), `src/utils/svgs.jsx` (small chevron icons).
- No API, request or dependency changes. Submitting, stopping and restarting batches behave as the image/audio/text generation specs describe, except that the bar clears after a started submit (see the `image-generation` delta).
- Docs: AGENTS.md (SearchBar description, layout order, IndexedDB stores and version, radius note).
