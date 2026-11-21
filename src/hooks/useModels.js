import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const useModels = () => {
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
        `${import.meta.env.VITE_POLLINATIONS_BASE_URL}/image/models`
      );

      if (!response.ok) {
        const errorMessage = `Failed to fetch models data!`;
        throw new Error(errorMessage);
      }

      const modelData = await response.json();

      // The list mixes image and video models; keep image models that don't need a paid balance.
      // `name` is sent to the API; `title` is shown in the dropdown.
      const imageModels = modelData
        .filter((model) => model?.category === "image" && !model?.paid_only)
        .map((model) => ({ name: model.name, title: model.title || model.name }));

      setModels(imageModels);
    } catch (error) {
      setError(error);
      // Raised once per failed load (not on renders). The fixed id also absorbs
      // StrictMode's second load in development while the first toast is shown.
      toast.error(error?.message, { toastId: "models-failed" });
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
  }, []);

  return { models, error, loading };
};

export default useModels;
