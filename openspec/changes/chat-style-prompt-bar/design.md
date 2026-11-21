# Design

## Context

- `SearchBar.jsx` is one component for all three create pages (`kind`), reading `{ prompt, setPrompt, generate, isGenerating, stop, settings, models, loading }` from `useCreatePage(kind)`. `Layout` mounts it with `key={kind}`, so it remounts on every page switch; the prompt text itself lives in the provider / `useMediaPage` and survives.
- `Layout` renders `WelcomeMessage`, `SearchBar`, the panel, then `ImagePresets` (the "Result" heading and grid). `App` wraps everything in `container mx-auto px-4 py-8 max-w-6xl`.
- Radii today: cards `rounded-xl` (`ImageCard`, `MediaCardShell`), panels `rounded-lg`, search bar `rounded-full`.
- `helpers/downloadStore.js` owns the only IndexedDB connection (`ai-studio`, version 1, store `downloads`) with a private `openDb` and `run(mode, makeRequest)`.
- Requirements: `specs/prompt-bar/spec.md` and `specs/app-navigation/spec.md` in this change.

## Goals / Non-Goals

**Goals:**
- Keep submit/stop/restart semantics identical; only the input element, its keys and its placement change.
- One IndexedDB connection for downloads and prompt history.

**Non-Goals:**
- No auto-scroll to new results, no chat-transcript view of past prompts and results.
- Chips are display only; they don't open menus or change settings.
- No cross-page shared history and no history UI beyond the two step buttons (no list, search or delete).
- The settings panel is not made collapsible or sticky.

## Decisions

### Prompt bar markup
A `<textarea rows={1}>` in a `rounded-lg` box (`border border-zinc-700 bg-zinc-900/10 backdrop-blur-sm`, same colours as today). Two rows inside the box: the textarea on top (full width), and a bottom row with the chips on the left and, on the right, the two history buttons and the round send/stop button (existing classes, `rounded-full`, purple when generating or when the text is non-empty). `SearchIcon` is no longer used by the bar; it stays exported from `utils/svgs` unless nothing else imports it, in which case it is removed. Small `ChevronUpIcon` / `ChevronDownIcon` are added to `utils/svgs`.

Auto-grow: a `useLayoutEffect` on `prompt` sets `style.height = "auto"` and then `style.height = min(scrollHeight, MAX)px`, with `max-h-48 overflow-y-auto` as the CSS cap. Alternative considered: CSS `field-sizing: content` — not supported in Firefox/Safari yet, so rejected.

Keys (`onKeyDown`): `Enter` without Shift and without `e.nativeEvent.isComposing` (or `keyCode === 229`) → `preventDefault()` and submit. `Shift+Enter` falls through to the default newline. `ArrowUp` / `ArrowDown` → history (below).

The component keeps its name and file (`SearchBar.jsx`) to avoid churn in `Layout` and the barrel; its comment calls it the prompt bar.

### Chips
Derived in the bar from `useCreatePage(kind)`: model title = `models.find(m => m.name === settings.model)?.title ?? settings.model`; "Loading models…" while `loading?.state`; "No model" when `settings.model` is empty. Image adds `${width}×${height}` (values as typed); audio adds `settings.voice` (omitted when the model has no voices); every page adds "Seed n" / "Random seed". Chips are `<span>`s styled like the seed badge (`rounded bg-zinc-800/70 px-2 py-0.5 text-xs text-zinc-300`), wrapping on narrow screens.

### History storage
`helpers/idb.js` (new) holds `openDb` and `run(storeName, mode, makeRequest)`, opening `ai-studio` at **version 2**. `onupgradeneeded` creates each missing store (`downloads` keyPath `id`, `prompts` keyPath `kind`), so a v1 database keeps its downloads and a fresh one gets both. `downloadStore.js` is reduced to its three functions on top of `idb.js`.

`helpers/promptHistoryStore.js`: `loadPromptHistory(kind)` → `string[]` (newest first, `[]` when missing) and `savePromptHistory(kind, entries)` → `put({ kind, entries })`. One record per page instead of one per prompt: the 50-entry cap, de-duplication and ordering are then a pure array operation, and a write is one `put`.

`helpers/addToHistory(entries, text, limit = 50)`: pure — returns `[text, ...entries.filter(e => e !== text)].slice(0, limit)`; ignores blank text (`text.trim() === ""`).

### History hook
`hooks/usePromptHistory(kind)` returns `{ entries, record(text), older(currentText), newer(), canOlder, canNewer, reset() }`.

- Module-level `cache = { image, audio, text }` keeps loaded/recorded entries across `SearchBar` remounts (page switches) so the list is read from IndexedDB once per page per session. On first use the hook loads; if a `record` happened before the load finished, the loaded list is merged by applying the session's recorded prompts on top with `addToHistory`, so nothing is lost.
- Browsing state is local to the hook: `index` (−1 = not recalling) and `draft` (text before the first recall). `older(current)` saves `draft` when `index === -1`, increments, and returns the entry to show; `newer()` decrements and returns the entry or, at −1, the draft. The bar calls `setPrompt` with the returned value and puts the caret at the end in a `requestAnimationFrame`/layout effect.
- `reset()` is called from the textarea's `onChange` (typing ends recalling) and after `record`. A write failure (or no IndexedDB) is caught and ignored: the cache still holds the entries for the session, as the spec requires, and no toast is raised.

Caret rule for the keys: ArrowUp recalls when `selectionStart === selectionEnd` and the text before the caret has no `\n`; ArrowDown when there is no `\n` after the caret. Only then `preventDefault()`. ArrowUp at the oldest entry and ArrowDown when `index === -1` do nothing special (default caret movement).

Clearing: `generate()` returns the batch promise when a batch starts and `undefined` when the submit is refused (empty text, no model, invalid size), so `submit()` calls `setPrompt("")` only when it got a promise. The auto-grow effect then shrinks the box to one line. Recording happens before, so the cleared text is the newest history entry.

Where `record` is called: in the bar's `submit()` whenever the text is not blank, before `generate()`, so refused submits (no model, invalid size) are recorded too, per the spec. Stop does not record.

### Layout
`App`'s container becomes `flex min-h-dvh flex-col` (keeping `container mx-auto px-4 max-w-6xl`, `pt-8`, no bottom padding so the docked bar reaches the edge). `Layout`'s `<main>` becomes `relative z-10 flex flex-1 flex-col`. On create routes the order is `WelcomeMessage`, `ImagePresets`, then a bottom group `<div className="mt-auto pt-6">` holding the panel and a `sticky bottom-0` wrapper around the prompt bar. The sticky wrapper has no background of its own; the bar's translucent `bg-zinc-900/10 backdrop-blur-sm` box is all that sits over results scrolling behind it. `mt-auto` gives the "start from the bottom" placement when content is short; once content is taller than the window it has no effect and the panel sits after the results. The Downloaded route keeps `WelcomeMessage` + `ImagePresets` only.

Alternative considered: making the panel sticky too — rejected; with Width/Height/presets it would cover most of a laptop screen.

### Radius
`rounded-xl` → `rounded-lg` in `ImageCard.jsx` and `MediaCardShell.jsx`; the prompt bar uses `rounded-lg`; panels already use it. Inner `rounded`, `rounded-md` (`from-field`) and `rounded-full` (send button, `Glow`) stay.

## Risks / Trade-offs

- [Version bump to 2 blocked by an old tab holding a v1 connection] → `onblocked` already rejects; downloads then fall back to the existing session-only warning and history to session-only. Add `db.onversionchange = () => db.close()` in `idb.js` so new tabs aren't blocked by this app's older tabs in future.
- [Results scrolling behind the translucent bar can make its text harder to read] → the bar's `backdrop-blur-sm` softens what is behind it; a background can be added back if needed.
- [Arrow-key hijacking surprises users editing multi-line text] → only the first-line/last-line caret rule triggers recall, matching shells and chat tools.
- [Multi-line prompts in GET URLs] → prompts are already `encodeURIComponent`-encoded, so `\n` becomes `%0A`; no API change.
- [Template deviation] → recorded in the proposal and AGENTS.md.

## Migration Plan

Opening the app after deploy upgrades `ai-studio` from 1 to 2 in place; the `downloads` store and its records are untouched. Rollback to the previous build would fail to open the v2 database with `VersionError`, which the existing code treats as "IndexedDB unavailable" (session-only downloads warning) — acceptable for a local-only app; clearing site data fully restores it.
