import { SIZE_MAX, SIZE_MIN, generateImageURL, sizeError } from "../helpers";
import { NO_MODEL_MESSAGE } from "../const";
import { toast } from "react-toastify";
import useBatch from "./useBatch";

const MAX_IMAGES = 9;
const INVALID_SIZE_MESSAGE = `Fix Width and Height (${SIZE_MIN}–${SIZE_MAX}) before generating.`;

const buildImageUrl = (args, seed) => generateImageURL({ ...args, seed });

// `blob` lets a download keep its own copy (see addDownload in the provider).
const readImage = async (response) => {
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  return { fields: { image: objectUrl, blob, size: blob.size }, objectUrl };
};

// The image page's batch: 9 images, one after another (see useBatch).
const usePrompt = (setImagesData) => {
  const { start, isGenerating, stop } = useBatch(setImagesData, {
    kind: "image",
    count: MAX_IMAGES,
    buildUrl: buildImageUrl,
    readResult: readImage,
  });

  // Every call cancels the batch in progress (if any) and starts a new one,
  // unless the settings can't be submitted: then nothing on screen changes.
  const handleGenerateImages = (args, prompt) => {
    if (!args?.model) {
      toast.error(NO_MODEL_MESSAGE, { toastId: "no-model" });
      return;
    }
    if (sizeError("width", args.width) || sizeError("height", args.height)) {
      toast.error(INVALID_SIZE_MESSAGE, { toastId: "invalid-size" });
      return;
    }

    return start({ ...args, prompt });
  };

  return { handleGenerateImages, isGenerating, stopGeneration: stop };
};

export default usePrompt;
