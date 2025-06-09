import { useEffect, useMemo, useState } from "react";
import { fetchWithTimeout, generateImageURL, sleep } from "../helpers";
import { toast } from "react-toastify";

const usePrompt = (settings) => {
  const [imagesData, setImagesData] = useState([]);

  const imageUrl = useMemo(() => generateImageURL(settings), [settings]);

  useEffect(() => {
    let isCancelled = false;
    const maxImages = 9;

    const generateImages = async (url) => {
      for (let i = 0; i < maxImages; i++) {
        if (isCancelled || i === maxImages) break;

        const seed = Math.floor(Math.random() * 1000000);
        const urlWithNextSeed = url + `&seed=${seed}`;
        const prompt = decodeURIComponent(
          new URL(url).pathname.split("/prompt/").at(1)
        );
        const id = crypto.randomUUID();
        const alt = `generated-${prompt}-${id}`;

        setImagesData((prev) => {
          if (i <= maxImages) {
            return [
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
            ];
          }
          return [...prev];
        });

        try {
          const response = await fetchWithTimeout(
            urlWithNextSeed,
            Number(import.meta.env.VITE_POLLINATIONS_TIMEOUT_INTERVAL)
          );

          if (!response.ok) {
            const errorMessage = `Failed to load!`;
            throw new Error(errorMessage);
          }

          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);

          setImagesData((prev) => {
            const newData = [...prev];
            if (i <= maxImages) {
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
            }
            return newData;
          });
          toast.success("Successfully Generated!");
        } catch (error) {
          setImagesData((prev) => {
            const newData = [...prev];
            if (i <= maxImages) {
              newData[i] = {
                id,
                image: null,
                alt,
                isLoading: false,
                error: true,
                errorMsz: error.message,
                size: 0,
              };
              return newData;
            }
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
