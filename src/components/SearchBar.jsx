import { useContext } from "react";
import { ArrowIcon, SearchIcon } from "../utils/svgs";
import { PollinationsContext } from "../contexts"; 

const SearchBar = () => {
  const { text, setText, settings, handleGenerateImages } =
    useContext(PollinationsContext);

  const handleText = (e) => {
    setText(e.target.value);
  };

  // Enter and the arrow button both submit; each submit cancels the batch in progress.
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
          onClick={submit}
          className={`${
            text.trim().length > 0
              ? "bg-purple-600 hover:bg-purple-500"
              : "bg-zinc-800 hover:bg-zinc-700"
          } transition-colors p-4 mr-1 rounded-full`}
        >
          <ArrowIcon />
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
