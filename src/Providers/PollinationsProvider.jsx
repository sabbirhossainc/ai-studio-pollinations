import { PollinationsContext } from "../contexts";
import { useMediaPage, useModels, usePrompt } from "../hooks";
import { AUDIO_PAGE, TEXT_PAGE } from "./mediaPages";

import {
  deleteDownload,
  pickDefaultModel,
  formatResolution,
  getResolutionName,
  keepRatio,
  loadDownloads,
  mergeDownloads,
  saveDownload,
} from "../helpers";
import { toast } from "react-toastify";

import { ASPECT_PRESETS, SEED_PATTERN } from "../const";
import { useEffect, useState } from "react";

// Shown once per session when the browser can't keep downloads (blocked storage, private mode, full disk).
let warnedNotKept = false;
const warnNotKept = () => {
  if (warnedNotKept) return;
  warnedNotKept = true;
  toast.warn("Downloads can't be saved in this browser, so they won't be kept after a reload.", {
    toastId: "downloads-not-kept",
  });
};

// A downloads entry has its own object URL, separate from the result card it came from.
// Records saved before audio and text existed have no `kind`: they are images.
// Text entries keep the answer itself (`text`) and need no object URL.
const toDownloadEntry = (
  { id, kind = "image", alt, seed, size, savedAt, voice, text },
  blob
) => {
  const entry = {
    id,
    kind,
    alt,
    seed,
    size,
    savedAt,
    type: blob?.type ?? "", // the item's MIME type, used for the saved file's extension
  };

  if (kind === "text") return { ...entry, text: text ?? "" };
  if (kind === "audio") return { ...entry, voice, audio: URL.createObjectURL(blob) };
  return { ...entry, image: URL.createObjectURL(blob) };
};

// Image and audio entries own an object URL; text entries have none.
const revokeEntryUrl = (entry) => {
  const url = entry?.image ?? entry?.audio;
  if (url) URL.revokeObjectURL(url);
};

// Text records keep only the blob, so their answer is read back from it.
const recordToEntry = async (record) => {
  const text = record.kind === "text" ? await record.blob.text() : undefined;
  return toDownloadEntry({ ...record, text }, record.blob);
};

const PollinationsProvider = ({ children }) => {
  const data = useModels();
  const audioPage = useMediaPage(AUDIO_PAGE);
  const textPage = useMediaPage(TEXT_PAGE);

  const [imagesData, setImagesData] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [text, setText] = useState("");
  const [settings, setSettings] = useState({
    model: "",
    width: "1024",
    height: "1024",
    seed: "",
    ratio: "1:1", // 1024×1024 is square, so the 1:1 preset starts selected (and locks the ratio)
  });

  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      model: pickDefaultModel(data?.models)?.name ?? "", // the most cost-effective model
    }));
  }, [data.models]);

  // A selected preset keeps its ratio: typing one side recalculates the other.
  // With no preset selected, only the typed side changes, and an exact preset size selects it.
  function setRatio(name, value) {
    const selected = ASPECT_PRESETS.find((p) => p.label === settings.ratio);

    if (selected) {
      const other = keepRatio(selected, name, value);
      const otherName = name === "width" ? "height" : "width";
      setSettings({
        ...settings,
        [name]: value,
        ...(other !== null && { [otherName]: other }),
      });
      return;
    }

    const width = name === "width" ? value : settings.width;
    const height = name === "height" ? value : settings.height;
    setSettings({
      ...settings,
      [name]: value,
      ratio: getResolutionName(formatResolution(width, height)),
    });
  }

  function handleChange(e) {
    const { name, value } = e.target;

    switch (name) {
      case "width":
        setRatio(name, value);
        break;

      case "height":
        setRatio(name, value);
        break;

      case "seed":
        // Empty (random) or a whole number of up to 9 digits; any other input is ignored.
        if (SEED_PATTERN.test(value)) {
          setSettings({ ...settings, seed: value });
        }
        break;

      default:
        setSettings({
          ...settings,
          [name]: value,
        });
        break;
    }
  }

  // Clicking a preset sets its size and selects it; clicking the selected one unselects it.
  function handleClick(label) {
    const preset = ASPECT_PRESETS.find((p) => p.label === label);
    if (!preset) return;

    if (settings.ratio === preset.label) {
      setSettings({ ...settings, ratio: null });
      return;
    }

    setSettings({
      ...settings,
      width: preset.width,
      height: preset.height,
      ratio: preset.label,
    });
  }

  // Load kept downloads once, merged with any made before the load finished.
  useEffect(() => {
    let cancelled = false;

    loadDownloads()
      .then((records) => Promise.all(records.map(recordToEntry)))
      .then((saved) => {
        if (cancelled) {
          saved.forEach(revokeEntryUrl);
          return;
        }
        setDownloads((current) => mergeDownloads(saved, current));
      })
      .catch(() => {
        if (!cancelled) warnNotKept();
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function addDownload(item) {
    if (!item?.blob || downloads.some((d) => d.id === item.id)) return;

    const entry = toDownloadEntry({ ...item, savedAt: Date.now() }, item.blob);
    setDownloads((current) =>
      current.some((d) => d.id === entry.id) ? current : [...current, entry]
    );

    const { id, kind, alt, seed, size, savedAt, voice } = entry;
    saveDownload({ id, kind, blob: item.blob, alt, seed, size, savedAt, voice }).catch(
      warnNotKept
    );
  }

  function removeDownload(id) {
    const entry = downloads.find((d) => d.id === id);
    if (!entry) return;

    revokeEntryUrl(entry);
    setDownloads((current) => current.filter((d) => d.id !== id));
    toast.success("Removed from Downloaded", { toastId: `removed-${id}` });

    deleteDownload(id).catch(() => {
      // Nothing was kept when storage is unavailable, so only a real delete failure is reported.
      if (!warnedNotKept) {
        toast.error("Couldn't delete the saved copy; it may come back after a reload.");
      }
    });
  }

  const { handleGenerateImages, isGenerating, stopGeneration } =
    usePrompt(setImagesData);
  // console.log("🚀 ~ PollinationsProvider ~ imagesData:", imagesData)
  // console.log("🚀 ~ PollinationsProvider ~ settings:", settings)

  const contextValue = {
    ...data,
    audioPage, // Create Audio page state (see useMediaPage)
    textPage, // Create Text page state
    imagesData,
    text,
    setText,
    settings,
    setSettings,
    handleGenerateImages,
    isGenerating,
    stopGeneration,
    downloads,
    addDownload,
    removeDownload,
    handleChange,
    handleClick,
  };

  return (
    <PollinationsContext.Provider value={contextValue}>
      {children}
    </PollinationsContext.Provider>
  );
};

export default PollinationsProvider;
