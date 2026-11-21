import { useContext } from "react";
import { PollinationsContext } from "../contexts";
import { useCreatePage } from "../hooks";
import ResultCard from "./ResultCard";

const EMPTY_RESULTS = {
  image: "No Image Generated Yet!",
  audio: "No Audio Generated Yet!",
  text: "No Text Generated Yet!",
};

// Audio and text make one full-width card per prompt, so it is easy to read.
const RESULT_GRIDS = {
  image: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4",
  audio: "grid grid-cols-1 gap-4",
  text: "grid grid-cols-1 gap-4",
};

// The "Result" grid of a create page (`kind`), or every download on the Downloaded page.
const ImagePresets = ({ route, kind = "image" }) => {
  const { downloads, removeDownload } = useContext(PollinationsContext);
  const { results } = useCreatePage(kind);

  return (
    <>
      {route !== "download" ? (
        <>
          <h3 className="text-zinc-200 mb-4 font-bold text-lg">Result</h3>
          <div className={RESULT_GRIDS[kind]}>
            {results?.length > 0 ? (
              results?.map((item) => <ResultCard item={item} key={item.id} />)
            ) : (
              <p className="text-amber-300 text-center col-span-1 sm:col-span-2 md:col-span-3">
                {EMPTY_RESULTS[kind]}
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {downloads?.length > 0 ? (
            downloads?.map((item) => (
              <ResultCard
                item={item}
                key={item.id}
                onRemove={() => removeDownload(item.id)}
              />
            ))
          ) : (
            <p className="text-amber-300 text-center col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-5">
              Nothing Downloaded Yet!
            </p>
          )}
        </div>
      )}
    </>
  );
};

export default ImagePresets;
