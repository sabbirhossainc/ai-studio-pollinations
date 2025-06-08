import { useEffect, useState } from "react";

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
        message: "Fetching models data...",
      }));

      const response = await fetch(
        `${import.meta.env.VITE_POLLINATIONS_BASE_URL}/models`
      );

      if (!response.ok) {
        const errorMessage = `Failed to fetch models data!`;
        throw new Error(errorMessage);
      }

      const modelData = await response.json();

      setModels(modelData);
    } catch (error) {
      setError(error);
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
