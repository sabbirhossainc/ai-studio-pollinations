import { useContext } from "react";
import { toast } from "react-toastify";
import { addClasses, saveItemFile } from "../../helpers";
import { DownloadIcon, Loader } from "../../utils/svgs";
import { PollinationsContext } from "../../contexts";

const boxStyle = "w-full h-48";

// ImageCard's shell (seed badge, "×" remove button, bottom-right download icon, loading
// and error states) around the content of an audio or text card. `children` is shown
// once the item has loaded. `onRemove` is passed only on the Downloaded page.
// `contentClass` replaces the loaded content box size (text cards grow with their answer),
// and `className` is added to the card itself.
const MediaCardShell = ({ item, onRemove, children, contentClass = boxStyle, className }) => {
  const { addDownload } = useContext(PollinationsContext);

  const handleDownload = (e) => {
    e.stopPropagation();
    saveItemFile(item);
    addDownload(item); // keeps one entry per item; already-kept items are skipped
    toast.success(`Downloaded! (${item?.size} bytes)`, { toastId: item?.id });
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onRemove();
  };

  let content;

  if (item?.isLoading) {
    content = (
      <div className={addClasses(boxStyle, "center bg-[#0f0f0f]")}>
        <div className="text-amber-300 text-center">
          <div role="status">
            <Loader />
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    );
  } else if (item?.error) {
    content = (
      <div className={addClasses(boxStyle, "center bg-[#1a0b2e]")}>
        <p className="text-red-500 text-center px-4">{item?.errorMsz}</p>
      </div>
    );
  } else {
    content = (
      <>
        <div
          className="absolute bottom-2 right-2 z-10 p-1"
          onClick={handleDownload}
          role="button"
          aria-label="Download"
          title="Download"
        >
          <DownloadIcon />
        </div>
        <div className={addClasses(contentClass, "bg-[#0f0f0f]")}>{children}</div>
      </>
    );
  }

  return (
    <div
      className={addClasses(
        "image-card rounded-xl overflow-hidden cursor-pointer relative",
        className
      )}
    >
      {item?.seed != null && (
        <span className="absolute top-2 left-2 z-10 rounded bg-black/60 px-2 py-0.5 text-xs text-zinc-200">
          Seed {item.seed}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          aria-label="Remove from Downloaded"
          title="Remove from Downloaded"
          onClick={handleRemove}
          className="absolute top-2 right-2 z-10 rounded bg-black/60 px-2 text-sm leading-6 text-zinc-200 hover:bg-red-600"
        >
          ×
        </button>
      )}
      {content}
    </div>
  );
};

export default MediaCardShell;
