import { useEffect, useRef, useState } from "react";
import { fetchWithTimeout, sleep } from "../helpers";
import { toast } from "react-toastify";

const WAIT_BETWEEN_REQUESTS_MS = 5000;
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

// Revoke all of a batch's object URLs. Downloads have their own URLs, so none are shared.
const releaseObjectUrls = (batch) => {
  batch.objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
};

// Runs one batch of `count` requests at a time, one after another, for any kind of result.
// - buildUrl(args, seed): the request URL, or null to end the batch
// - readResult(response, args): { fields, objectUrl? }; fields are merged into the card,
//   objectUrl (if any) is revoked when the batch is replaced
// Returns start(args) (cancels the running batch first), isGenerating and stop().
const useBatch = (setResults, { kind, count, buildUrl, readResult }) => {
  // The current batch: { controller: AbortController, objectUrls: Map<id, url> }
  const batchRef = useRef(null);
  // True from a batch's start until it is stopped or has made all its requests.
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    return () => batchRef.current?.controller.abort();
  }, []);

  const runBatch = async (args, batch) => {
    const { signal } = batch.controller;

    // One base per batch: the Seed field, or a random base when it is empty. Item i uses base + i.
    const baseSeed =
      args.seed === "" || args.seed == null
        ? Math.floor(Math.random() * RANDOM_SEED_LIMIT)
        : Number(args.seed);

    for (let i = 0; i < count; i++) {
      if (signal.aborted) return;

      const seed = baseSeed + i;
      const url = buildUrl(args, seed);
      if (!url) return;

      const id = crypto.randomUUID();
      const alt = `generated-${args.prompt}-${id}`;
      const updateItem = (fields) =>
        setResults((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...fields } : item))
        );

      setResults((prev) => [
        ...prev,
        {
          id,
          kind,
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

        const { fields, objectUrl } = await readResult(response, args);
        if (signal.aborted) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          return;
        }
        if (objectUrl) batch.objectUrls.set(id, objectUrl);

        updateItem({ ...fields, isLoading: false });
        toast.success("Successfully Generated!");
      } catch (error) {
        // Cancelled by a newer prompt or Stop: end silently.
        if (signal.aborted) return;

        const timedOut =
          error?.name === "TimeoutError" || error?.name === "AbortError";

        updateItem({
          image: null,
          isLoading: false,
          error: true,
          errorMsz: timedOut ? "Unable to load!" : error.message,
        });
      }

      if (i < count - 1) await sleep(WAIT_BETWEEN_REQUESTS_MS, signal);
    }
  };

  // Cancels the batch in progress (if any), clears the results and starts a new batch.
  // Submit checks belong in the caller, before start().
  const start = (args) => {
    const previous = batchRef.current;
    if (previous) {
      previous.controller.abort();
      releaseObjectUrls(previous);
    }

    const batch = { controller: new AbortController(), objectUrls: new Map() };
    batchRef.current = batch;
    setResults([]);
    setIsGenerating(true);

    return runBatch(args, batch).finally(() => {
      // An older batch ending late must not reset a newer batch's state.
      if (batchRef.current === batch) setIsGenerating(false);
    });
  };

  // Ends the running batch but keeps its loaded and failed cards. The batch stays in
  // batchRef so the next batch releases its object URLs, as when a prompt replaces it.
  const stop = () => {
    const batch = batchRef.current;
    if (!batch || batch.controller.signal.aborted) return;

    batch.controller.abort();
    // The loop ends silently on abort, so the card still loading is removed here.
    setResults((prev) => prev.filter((item) => !item.isLoading));
    setIsGenerating(false);
  };

  return { start, isGenerating, stop };
};

export default useBatch;
