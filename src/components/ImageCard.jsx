import { useContext } from "react";
import { addClasses, fileExtension, imgDownloader } from "../helpers";
import { DownloadIcon, Loader } from "../utils/svgs";
import { PollinationsContext } from "../contexts";
import { toast } from "react-toastify";

const cardStyle = "w-full h-48 object-cover";

// `onRemove` is passed only on the Downloaded page.
const ImageCard = ({ item, onRemove }) => {
  const { addDownload } = useContext(PollinationsContext);

  const handleDownload = (e) => {
    e.stopPropagation();
    // Result cards have the blob; Downloaded page entries carry its `type`.
    const extension = fileExtension(item?.blob?.type ?? item?.type);
    imgDownloader(item?.image, `${item?.alt}${extension}`);
    addDownload(item); // keeps one entry per image; already-kept items are skipped
    toast.success(`Downloaded! (${item?.size} bytes)`, { toastId: item?.id });
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onRemove();
  };

  let content;

  if (item?.isLoading) {
    content = (
      <div className={addClasses(cardStyle, "center bg-[#0f0f0f]")}>
        <div className="text-amber-300 text-center">
          <div role="status">
            <Loader />
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (item?.error) {
    content = (
      <div className={addClasses(cardStyle, "center bg-[#1a0b2e]")}>
        <p className="text-red-500 text-center">{item?.errorMsz}</p>
      </div>
    );
  }

  if (!item?.isLoading && !item?.error) {
    content = (
      <>
        <div className="absolute bottom-2 right-2 p-1" onClick={handleDownload}>
          <DownloadIcon />
        </div>
        <img src={item?.image} alt={item?.alt} className={cardStyle} />
      </>
    );
  }

  return (
    <div className="image-card rounded-xl overflow-hidden cursor-pointer relative">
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

export default ImageCard;
