import { useLayoutEffect, useRef } from "react";
import { ArrowIcon, ChevronDownIcon, ChevronUpIcon, StopIcon } from "../utils/svgs";
import { useCreatePage, usePromptHistory } from "../hooks";

const BUTTON_LABELS = {
  image: "Generate images",
  audio: "Generate audio",
  text: "Generate text",
};

const PLACEHOLDERS = {
  image: "Create with Prompts",
  audio: "Type the text to speak",
  text: "Ask anything",
};

// Tallest the text box grows before it scrolls (matches max-h-48).
const MAX_HEIGHT = 192;

const chipClass = "rounded bg-zinc-800/70 px-2 py-0.5 text-xs text-zinc-300";
const historyButtonClass =
  "p-1.5 rounded text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400 transition-colors";

// The read-only settings chips of a create page.
const settingsChips = (kind, { models, loading, settings }) => {
  let model;
  if (loading?.state) model = "Loading models…";
  else if (!settings.model) model = "No model";
  else model = models?.find((m) => m.name === settings.model)?.title ?? settings.model;

  const chips = [model];
  if (kind === "image") chips.push(`${settings.width}×${settings.height}`);
  if (kind === "audio" && settings.voice) chips.push(settings.voice);
  chips.push(settings.seed ? `Seed ${settings.seed}` : "Random seed");
  return chips;
};

// The chat-style prompt bar of one create page (`kind`: "image", "audio" or "text"):
// a growing multi-line box, the settings chips, prompt-history buttons and the send/stop button.
const SearchBar = ({ kind = "image" }) => {
  const page = useCreatePage(kind);
  const { prompt, setPrompt, generate, isGenerating, stop } = page;
  const history = usePromptHistory(kind);
  const textareaRef = useRef(null);
  const caretToEnd = useRef(false);

  // Grow with the text up to MAX_HEIGHT, then scroll; put the caret at the end after a recall.
  useLayoutEffect(() => {
    const box = textareaRef.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${Math.min(box.scrollHeight, MAX_HEIGHT)}px`;
    if (caretToEnd.current) {
      caretToEnd.current = false;
      box.setSelectionRange(box.value.length, box.value.length);
    }
  }, [prompt]);

  const handleText = (e) => {
    history.reset(); // typing ends recalling; the edited text is what the user is typing
    setPrompt(e.target.value);
  };

  const show = (text) => {
    if (text == null) return false;
    caretToEnd.current = true;
    setPrompt(text);
    return true;
  };

  const showOlder = () => show(history.older(prompt));
  const showNewer = () => show(history.newer());

  // Enter submits, cancelling the batch in progress. The button submits when idle
  // and stops the running batch (keeping its results) while generating.
  // generate() returns the batch's promise only when a batch starts, so a refused submit
  // (no model, invalid size) keeps the text; a started one empties the bar.
  const submit = () => {
    if (!prompt) return;
    history.record(prompt);
    if (generate()) setPrompt("");
  };

  const handleKeyDown = (e) => {
    const composing = e.nativeEvent.isComposing || e.keyCode === 229;

    if (e.key === "Enter" && !e.shiftKey && !composing) {
      e.preventDefault();
      submit();
      return;
    }

    const { selectionStart, selectionEnd, value } = e.currentTarget;
    if (composing || selectionStart !== selectionEnd) return;

    // Recall only from the first line (ArrowUp) or the last line (ArrowDown).
    if (e.key === "ArrowUp" && !value.slice(0, selectionStart).includes("\n")) {
      if (showOlder()) e.preventDefault();
    } else if (e.key === "ArrowDown" && !value.slice(selectionEnd).includes("\n")) {
      if (showNewer()) e.preventDefault();
    }
  };

  return (
    <div className="relative rounded-lg border border-zinc-700 bg-zinc-900/10 backdrop-blur-sm">
      <textarea
        ref={textareaRef}
        rows={1}
        value={prompt}
        onChange={handleText}
        onKeyDown={handleKeyDown}
        placeholder={PLACEHOLDERS[kind]}
        className="block outline-none w-full max-h-48 overflow-y-auto resize-none px-5 pt-4 pb-2 bg-transparent text-white placeholder-zinc-400 text-lg"
      />
      <div className="flex items-end gap-3 px-3 pb-3 pl-5">
        <div className="flex flex-1 flex-wrap items-center gap-2 pb-1">
          {settingsChips(kind, page).map((chip, i) => (
            <span className={chipClass} key={i}>
              {chip}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={showOlder}
            disabled={!history.canOlder}
            aria-label="Previous prompt"
            title="Previous prompt"
            className={historyButtonClass}
          >
            <ChevronUpIcon />
          </button>
          <button
            type="button"
            onClick={showNewer}
            disabled={!history.canNewer}
            aria-label="Next prompt"
            title="Next prompt"
            className={historyButtonClass}
          >
            <ChevronDownIcon />
          </button>
          <button
            type="button"
            onClick={isGenerating ? stop : submit}
            aria-label={isGenerating ? "Stop generating" : BUTTON_LABELS[kind]}
            className={`${
              isGenerating || prompt.trim().length > 0
                ? "bg-purple-600 hover:bg-purple-500"
                : "bg-zinc-800 hover:bg-zinc-700"
            } transition-colors p-3 ml-1 rounded-full`}
          >
            {isGenerating ? <StopIcon /> : <ArrowIcon />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
