import { useContext } from "react";
import { PollinationsContext } from "../contexts";
import ImageCard from "./ImageCard";

const ImagePresets = ({ route }) => {
  const { imagesData, downloads, removeDownload } = useContext(PollinationsContext);
  console.log("🚀 ~ ImagePresets ~ imagesData:", imagesData)

  return (
    <>
      {route === "create" ? (
        <>
          <h3 className="text-zinc-200 mb-4 font-bold text-lg">Result</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
            {imagesData?.length > 0 ? (
              imagesData?.map((item) => <ImageCard item={item} key={item.id} />)
            ) : (
              <p className="text-amber-300 text-center col-span-1 sm:col-span-2 md:col-span-3">
                No Image Generated Yet!
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {downloads?.length > 0 ? (
            downloads?.map((item) => (
              <ImageCard
                item={item}
                key={item.id}
                onRemove={() => removeDownload(item.id)}
              />
            ))
          ) : (
            <p className="text-amber-300 text-center col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-5">
              No Image Downloaded Yet!
            </p>
          )}
        </div>
      )}
    </>
  );
};

export default ImagePresets;
