import { useContext } from "react";
import { addClasses, imgDownloader } from "../helpers";
import { DownloadIcon, Loader } from "../utils/svgs";
import { PollinationsContext } from "../contexts";
import { toast } from "react-toastify";

const cardStyle = "w-full h-48 object-cover";

const ImageCard = ({ item }) => {
  const { downloads, setDownloads } = useContext(PollinationsContext);

  const handleDownload = (e) => {
    e.stopPropagation();
    imgDownloader(item?.image, `${item?.alt}.png`);
    const isDownloaded = downloads?.some((d) => d?.id === item?.id);
    if (!isDownloaded) {
      setDownloads([...downloads, item]);
    }
    toast.success(`Downloaded! (${item?.size} bytes)`, { toastId: item?.id });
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
      {content}
    </div>
  );
};

export default ImageCard;
