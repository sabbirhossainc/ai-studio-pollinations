# Tasks

There is no test framework, so verification is `npm run lint`, `npm run build` and checks in the running app (`npm run dev`).

## 1. Shared IndexedDB and prompt history storage

- [x] 1.1 Add `src/helpers/idb.js` with `openDb` (database `ai-studio`, version 2, `onupgradeneeded` creating missing `downloads` (keyPath `id`) and `prompts` (keyPath `kind`) stores, `onversionchange` closing the connection) and `run(storeName, mode, makeRequest)`; rewrite `downloadStore.js` on top of it. Verify: with an existing v1 database holding downloads, reload the app and the Downloaded page still lists them, and DevTools → Application → IndexedDB shows `ai-studio` v2 with both stores.
- [x] 1.2 Add `src/helpers/addToHistory.js` (pure: newest first, moves a repeat to the front, ignores blank text, keeps 50) and `src/helpers/promptHistoryStore.js` (`loadPromptHistory(kind)`, `savePromptHistory(kind, entries)`); export both from `helpers/index.js`. Verify: `npm run lint` passes, and in the dev console `addToHistory(["b","a"], "a")` gives `["a","b"]` and 51 inputs keep 50.
- [x] 1.3 Update AGENTS.md's IndexedDB paragraph (version 2, `prompts` store with one `{ kind, entries }` record per page, `helpers/idb`, session-only fallback with no toast for history). Verify: the paragraph matches the code.

## 2. Prompt history hook

- [x] 2.1 Add `src/hooks/usePromptHistory.js` (module-level per-kind cache, one load per page per session merged with prompts recorded before it finished, `record`, `older(current)`, `newer()`, `canOlder`, `canNewer`, `reset`; storage errors ignored) and export it from `hooks/index.js` (import siblings by file). Verify: `npm run lint` passes.

## 3. Prompt bar

- [x] 3.1 Rewrite `src/components/SearchBar.jsx` as the prompt bar: auto-growing `<textarea rows={1}>` capped at `max-h-48`, `rounded-lg` box with the existing border and background, no search icon, page placeholders unchanged. Verify: typing three wrapped lines grows the box, deleting them shrinks it to one line, and a very long paste scrolls inside the box.
- [x] 3.2 Keys: Enter (not Shift, not composing) prevents the newline and submits; Shift+Enter inserts a newline; ArrowUp/ArrowDown recall per the first/last-line caret rule with the caret moved to the end; typing calls `reset`. Verify each `prompt-bar` scenario under "Enter submits…" and "Arrow keys recall…" by hand on all three pages.
- [x] 3.3 Bottom row: settings chips (model title / "Loading models…" / "No model", image size `W×H`, audio voice, "Seed n" / "Random seed"), "Previous prompt" / "Next prompt" chevron buttons with disabled states (add `ChevronUpIcon`/`ChevronDownIcon` to `utils/svgs`, remove `SearchIcon` if unused), and the send/stop button at the bottom-right with its current classes and aria-labels. Verify: chips update when settings change, buttons step through the history and disable at the ends, and the Stop button still stops a running batch.
- [x] 3.4 `submit()` records non-blank text with `record` before `generate()`; Stop does not record. Verify: a refused submit (no model) still appears on ArrowUp, the history keeps 50 per page, a repeated prompt moves to the newest slot, each page's history is separate, and history survives a reload.
- [x] 3.5 Update AGENTS.md's `SearchBar` paragraph (multi-line prompt bar, Enter/Shift+Enter, chips, history keys and buttons). Verify: the paragraph matches the code.

- [x] 3.6 Clear the prompt bar when a submit starts a batch (`generate()` returned a promise); keep the text on a refused submit. Verify: Enter empties the bar and shrinks it to one line, an invalid size or missing model keeps the text, and ArrowUp + Enter resubmits the same prompt.

## 4. Chat-style layout and radius

- [x] 4.1 `App.jsx` container becomes a full-height flex column (`min-h-dvh`, top padding only); `Layout.jsx` main becomes `flex flex-1 flex-col` and renders, on create routes, `WelcomeMessage`, `ImagePresets`, then a `mt-auto` group with the panel and a `sticky bottom-0` prompt bar wrapper with no background of its own. Downloaded route unchanged. Verify: with no results the panel and bar sit at the bottom of the window; with 9 images the bar stays visible while scrolling and the last row is reachable; the Downloaded page shows no bar or panel.
- [x] 4.2 Change `rounded-xl` to `rounded-lg` in `ImageCard.jsx` and `ui/MediaCardShell.jsx`; leave inner badges, fields, preset buttons and the send button as they are. Verify: cards, panels and prompt bar have matching 8px corners on all create pages and on Downloaded.
- [x] 4.3 Update AGENTS.md's `Layout` paragraph (new order, bottom docking) and note the deliberate template deviations (prompt bar markup, order, radius) under Project. Verify: the paragraphs match the code.

## 5. Integration checks

- [x] 5.1 `npm run lint` and `npm run build` pass.
- [ ] 5.2 In the running app, re-check the existing generation behaviour through the new bar on all three pages: Enter starts a batch, Enter with a new or recalled prompt mid-batch restarts it, the bar empties after each started batch, the button stops it, empty input does nothing, switching pages keeps each page's prompt and results, and the URL `?page=` routing still works.

## Workflow follow-up

- Archive the change once implemented and reviewed (syncs `prompt-bar` and `app-navigation` into `openspec/specs/`).
