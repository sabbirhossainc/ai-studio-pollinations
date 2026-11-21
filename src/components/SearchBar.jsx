import { ArrowIcon, SearchIcon, StopIcon } from "../utils/svgs";
import { useCreatePage } from "../hooks";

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

// The prompt bar of one create page (`kind`: "image", "audio" or "text").
const SearchBar = ({ kind = "image" }) => {
  const { prompt, setPrompt, generate, isGenerating, stop } = useCreatePage(kind);

  const handleText = (e) => {
    setPrompt(e.target.value);
  };

  // Enter submits, cancelling the batch in progress. The button submits when idle
  // and stops the running batch (keeping its results) while generating.
  const submit = () => {
    if (prompt) generate();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") submit();
  };

  return (
    <div className="relative mb-8 rounded-full overflow-hidden border border-zinc-700 bg-zinc-900/10 backdrop-blur-sm">
      <div className="flex items-center">
        <div className="pl-5 pr-2">
          <SearchIcon />
        </div>
        <input
          type="text"
          value={prompt}
          onChange={handleText}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDERS[kind]}
          className="outline-none w-full py-4 px-2 bg-transparent text-white placeholder-zinc-400 text-lg"
        />
        <button
          onClick={isGenerating ? stop : submit}
          aria-label={isGenerating ? "Stop generating" : BUTTON_LABELS[kind]}
          className={`${
            isGenerating || prompt.trim().length > 0
              ? "bg-purple-600 hover:bg-purple-500"
              : "bg-zinc-800 hover:bg-zinc-700"
          } transition-colors p-4 mr-1 rounded-full`}
        >
          {isGenerating ? <StopIcon /> : <ArrowIcon />}
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
