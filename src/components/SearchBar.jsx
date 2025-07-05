import { useContext } from "react";
import { ArrowIcon, SearchIcon } from "../utils/svgs";
import { PollinationsContext } from "../contexts"; 

const SearchBar = () => {
  const { text, setText, settings, setSettings, handleGenerateImages } =
    useContext(PollinationsContext);

  const handleText = (e) => {
    const value = e.target.value;
    setText(value);
  };

  const handleKeyDown = (e) => {
    const value = e.target.value;
    if (e.key === "Enter" && value) {
  
      setSettings({
        ...settings,
        prompt: value,
      });
      handleGenerateImages(settings,value)
    }
  };

  const handleClick = () => {
    // const value = e.target.value;
    // console.log("🚀 ~ handleClick ~ value:", value)

    if (text) {
      setSettings({
        ...settings,
        prompt: text,
      });
    }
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
          onClick={handleClick}
          className="bg-zinc-800 hover:bg-zinc-700 transition-colors p-4 mr-1 rounded-full"
        >
          <ArrowIcon />
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
