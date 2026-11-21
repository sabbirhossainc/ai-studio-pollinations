import { useContext } from "react";
import { ArrowIcon, SearchIcon, StopIcon } from "../utils/svgs";
import { PollinationsContext } from "../contexts";

const SearchBar = () => {
  const {
    text,
    setText,
    settings,
    handleGenerateImages,
    isGenerating,
    stopGeneration,
  } = useContext(PollinationsContext);

  const handleText = (e) => {
    setText(e.target.value);
  };

  // Enter submits, cancelling the batch in progress. The button submits when idle
  // and stops the running batch (keeping its images) while generating.
  const submit = () => {
    if (text) handleGenerateImages(settings, text);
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
          value={text}
          onChange={handleText}
          onKeyDown={handleKeyDown}
          placeholder="Create with Prompts"
          className="outline-none w-full py-4 px-2 bg-transparent text-white placeholder-zinc-400 text-lg"
        />
        <button
          onClick={isGenerating ? stopGeneration : submit}
          aria-label={isGenerating ? "Stop generating" : "Generate images"}
          className={`${
            isGenerating || text.trim().length > 0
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
