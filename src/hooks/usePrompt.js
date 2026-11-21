import { useEffect, useRef, useState } from "react";
import {
  SIZE_MAX,
  SIZE_MIN,
  fetchWithTimeout,
  generateImageURL,
  sizeError,
  sleep,
} from "../helpers";
import { toast } from "react-toastify";

const MAX_IMAGES = 9;
const WAIT_BETWEEN_IMAGES_MS = 5000;
const NO_MODEL_MESSAGE =
  "No model available. The model list didn't load, so reload the page to try again.";
const INVALID_SIZE_MESSAGE = `Fix Width and Height (${SIZE_MIN}–${SIZE_MAX}) before generating.`;
const RANDOM_SEED_LIMIT = 1000000; // random base seeds are 0..999999
const REQUEST_TIMEOUT_MS =
  Number(import.meta.env.VITE_POLLINATIONS_TIMEOUT_INTERVAL) || 10000;
const API_KEY = import.meta.env.VITE_POLLINATIONS_API_KEY?.trim();
const AUTH_HEADERS = API_KEY ? { Authorization: `Bearer ${API_KEY}` } : undefined;

// Pollinations errors are JSON: { status, success: false, error: { code, message } }.
const readErrorMessage = async (response) => {
  try {
    const body = await response.json();
    return body?.error?.message || `Failed to load! (HTTP ${response.status})`;
  } catch {
    return `Failed to load! (HTTP ${response.status})`;
  }
};

// Revoke a batch's object URLs, except those still shown on the Downloaded page.
// Revoke all of a batch's object URLs. Downloads have their own URLs, so none are shared.
const releaseObjectUrls = (batch) => {
  batch.objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
};

const usePrompt = (setImagesData) => {
  // The current batch: { controller: AbortController, objectUrls: Map<id, url> }
  const batchRef = useRef(null);
  // True from a batch's start until it is stopped or has requested all its images.
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    return () => batchRef.current?.controller.abort();
  }, []);

  const runBatch = async (args, batch) => {
    const { signal } = batch.controller;

    // One base per batch: the Seed field, or a random base when it is empty. Image i uses base + i.
    const baseSeed =
      args.seed === "" || args.seed == null
        ? Math.floor(Math.random() * RANDOM_SEED_LIMIT)
        : Number(args.seed);

    for (let i = 0; i < MAX_IMAGES; i++) {
      if (signal.aborted) return;

      const seed = baseSeed + i;
      const url = generateImageURL({ ...args, seed });
      if (!url) return;

      const id = crypto.randomUUID();
      const alt = `generated-${args.prompt}-${id}`;
      const updateImage = (fields) =>
        setImagesData((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...fields } : item))
        );

      setImagesData((prev) => [
        ...prev,
        {
          id,
          seed,
          image: "",
          alt,
          isLoading: true,
          error: false,
          errorMsz: "",
          size: 0,
        },
      ]);

      try {
        const response = await fetchWithTimeout(url, {
          signal,
          timeout: REQUEST_TIMEOUT_MS,
          headers: AUTH_HEADERS,
        });
        if (signal.aborted) return;

        if (!response.ok) {
          const message = await readErrorMessage(response);
          if (signal.aborted) return;
          throw new Error(message);
        }

        const blob = await response.blob();
        if (signal.aborted) return;

        const objectUrl = URL.createObjectURL(blob);
        batch.objectUrls.set(id, objectUrl);

        // `blob` lets a download keep its own copy (see addDownload in the provider).
        updateImage({ image: objectUrl, blob, isLoading: false, size: blob.size });
        toast.success("Successfully Generated!");
      } catch (error) {
        // Cancelled by a newer prompt or Stop: end silently.
        if (signal.aborted) return;

        const timedOut =
          error?.name === "TimeoutError" || error?.name === "AbortError";

        updateImage({
          image: null,
          isLoading: false,
          error: true,
          errorMsz: timedOut ? "Unable to load!" : error.message,
        });
      }

      if (i < MAX_IMAGES - 1) await sleep(WAIT_BETWEEN_IMAGES_MS, signal);
    }
  };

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

    const previous = batchRef.current;
    if (previous) {
      previous.controller.abort();
      releaseObjectUrls(previous);
    }

    const batch = { controller: new AbortController(), objectUrls: new Map() };
    batchRef.current = batch;
    setImagesData([]);
    setIsGenerating(true);

    return runBatch({ ...args, prompt }, batch).finally(() => {
      // An older batch ending late must not reset a newer batch's state.
      if (batchRef.current === batch) setIsGenerating(false);
    });
  };

  // Ends the running batch but keeps its loaded and failed cards. The batch stays in
  // batchRef so the next batch releases its object URLs, as when a prompt replaces it.
  const stopGeneration = () => {
    const batch = batchRef.current;
    if (!batch || batch.controller.signal.aborted) return;

    batch.controller.abort();
    // The loop ends silently on abort, so the card still loading is removed here.
    setImagesData((prev) => prev.filter((item) => !item.isLoading));
    setIsGenerating(false);
  };

  return { handleGenerateImages, isGenerating, stopGeneration };
};

export default usePrompt;
