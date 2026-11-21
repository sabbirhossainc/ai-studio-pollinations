import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { toPrice } from "../helpers";

// Image models: the list mixes image and video models; keep image models that don't
// need a paid balance. `name` is sent to the API; `title` is shown in the dropdown.
// `price` is the cost per image, which only flat-rate models list (others are priced per
// token and can't be compared per image); it picks the default (helpers/defaultModel).
export const toImageModels = (modelData) =>
  modelData
    .filter((model) => model?.category === "image" && !model?.paid_only)
    .map((model) => ({
      name: model.name,
      title: model.title || model.name,
      price: model.flat_rate ? toPrice(model.pricing?.completionImageTokens) : null,
      community: Boolean(model.community),
      health: model.health?.status,
    }));

const IMAGE_OPTIONS = {
  toastId: "models-failed",
  message: "Failed to fetch models data!",
};

// Loads one model list (`path`, e.g. "/image/models") on mount and maps it with `toModels`.
// On failure it raises one toast with `message`; `toastId` keeps it to one per list.
const useModels = (
  path = "/image/models",
  toModels = toImageModels,
  { toastId, message } = IMAGE_OPTIONS
) => {
  const [models, setModels] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState({
    state: false,
    message: "",
  });

  const fetchModels = async () => {
    try {
      setLoading((prev) => ({
        ...prev,
        state: true,
        message: "Fetching models...",
      }));

      const response = await fetch(
        `${import.meta.env.VITE_POLLINATIONS_BASE_URL}${path}`
      );

      if (!response.ok) {
        throw new Error(message);
      }

      const modelData = await response.json();
      if (!Array.isArray(modelData)) throw new Error(message);

      setModels(toModels(modelData));
    } catch (error) {
      setError(error);
      // Raised once per failed load (not on renders). The fixed id also absorbs
      // StrictMode's second load in development while the first toast is shown.
      toast.error(error?.message || message, { toastId });
    } finally {
      setLoading({
        state: false,
        message: "",
      });
    }
  };

  useEffect(() => {
    let flag = false;

    if (!flag) {
      fetchModels();
    }

    return () => {
      flag = true;
    };
    // Loaded once on mount; the arguments are fixed per call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { models, error, loading };
};

export default useModels;
