import { useEffect, useMemo, useState } from "react";
import { fetchWithTimeout, generateImageURL, sleep } from "../helpers";

const usePrompt = (settings) => {
  const [imagesData, setImagesData] = useState([]);

  const imageUrl = useMemo(() => generateImageURL(settings), [settings]);

  useEffect(() => {
    let isCancelled = false;
    const maxImages = 9;

    const generateImages = async (url) => {
      for (let i = 0; i < maxImages; i++) {
        if (isCancelled) break;

        const seed = Math.floor(Math.random() * 1000000);
        const urlWithNextSeed = url + `&seed=${seed}`;
        const prompt = decodeURIComponent(
          new URL(url).pathname.split("/prompt/").at(1)
        );
        const id = i + 1;
        const alt = `generated-${prompt}-${id}`;

        setImagesData((prev) => [
          ...prev,
          {
            id,
            image: "",
            alt,
            isLoading: true,
            error: false,
            errorMsz: "",
            size: 0,
          },
        ]);

        try {
          const response = await fetchWithTimeout(
            urlWithNextSeed,
            import.meta.env.VITE_POLLINATIONS_TIMEOUT_INTERVAL
          );

          if (!response.ok) {
            const errorMessage = `Failed to load!`;
            throw new Error(errorMessage);
          }

          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);

          setImagesData((prev) => {
            const newData = [...prev];
            newData[i] = {
              id,
              image: objectUrl,
              alt,
              isLoading: false,
              error: false,
              errorMsz: "",
              size: blob.size,
            };
            return newData;
          });
        } catch (error) {
          setImagesData((prev) => {
            const newData = [...prev];
            newData[i] = {
              id,
              image: "",
              alt,
              isLoading: false,
              error: true,
              errorMsz: error.message,
              size: 0,
            };
            return newData;
          });
        } finally {
          await sleep(5000); // Wait 5s before next
        }
      }
    };

    if (imageUrl) {
      isCancelled = false;
      setImagesData([]);
      generateImages(imageUrl);
    } else {
      isCancelled = true;
      setImagesData([]);
    }

    return () => {
      isCancelled = true;
    };
  }, [imageUrl]);

  return { imagesData };
};

export default usePrompt;
