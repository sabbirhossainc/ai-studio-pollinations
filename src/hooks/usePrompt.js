import { useRef } from "react";
import { fetchWithTimeout, generateImageURL, sleep } from "../helpers";
import { toast } from "react-toastify";

const usePrompt = (settings, setImagesData) => {
  const tokenRef = useRef(null);
  // const url = useMemo(() => generateImageURL(settings), [settings]);
  // console.log("🚀 ~ usePrompt ~ url:", url)

  // useEffect(() => {
  // let isCancelled = false;

  const maxImages = 9;

  const generateImages = async (args) => {
    setImagesData([]);
    tokenRef.current = args.token;

    for (let i = 0; i < maxImages; i++) {
      // console.log("🚀 ~ generateImages ~ args:", args);
      const url = generateImageURL(args);

      // console.log("🚀 ~ generateImages ~ url:", url);
      if (!url || i === maxImages || args.isNewToken) break;

      // const urlWithNextSeed = url + `&seed=${seed}`;
      // const prompt = decodeURIComponent(
      //   new URL(url).pathname.split("/prompt/").at(1)
      // );
      const id = crypto.randomUUID();
      const alt = `generated-${args.prompt}-${id}`;

      if (i <= maxImages && !args.isNewToken) {
        setImagesData((prev) => {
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
        });
      }

      try {
        const response = await fetchWithTimeout(
          url,
          Number(import.meta.env.VITE_POLLINATIONS_TIMEOUT_INTERVAL)
        );

        if (!response.ok) {
          const errorMessage = `Failed to load!`;
          throw new Error(errorMessage);
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        if (i <= maxImages && !args.isNewToken) {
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
        }

        toast.success("Successfully Generated!");
      } catch (error) {
        if (i <= maxImages && !args.isNewToken) {
          setImagesData((prev) => {
            const newData = [...prev];
            if (i <= maxImages && !args.isNewToken) {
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
          });
        }
      } finally {
        if (!args.isNewToken) await sleep(5000); // Wait 5s before next
      }
    }
  };

  //   if (imageUrl) {
  //     isCancelled = false;
  //     setImagesData([]);
  //     generateImages(imageUrl);
  //   } else {
  //     isCancelled = true;
  //     setImagesData([]);
  //   }

  //   return () => {
  //     isCancelled = true;
  //   };
  // }, [imageUrl]);

  // useEffect(() => {
  //   isCancelled = true;
  // }, [settings.prompt])

  const handleGenerateImages = async (args, value) => {
    const genarateToken = crypto.randomUUID();

    const isNewToken =
      tokenRef.current === null || tokenRef.current === genarateToken
        ? false
        : tokenRef.current !== genarateToken;

    await generateImages({
      ...args,
      prompt: value,
      token: genarateToken,
      isNewToken,
    });

    tokenRef.current = null;
  };

  return { handleGenerateImages };
};

export default usePrompt;
