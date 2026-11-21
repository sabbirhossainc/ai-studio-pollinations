import { PollinationsContext } from "../contexts";
import { useModels, usePrompt } from "../hooks";

import {
  deleteDownload,
  formatResolution,
  getResolutionName,
  loadDownloads,
  mergeDownloads,
  saveDownload,
} from "../helpers";
import { toast } from "react-toastify";

import {
  STANDARD_WIDESCREEN,
  SUPER_ULTRAWIDE,
  TRUE_SQUARE,
  WIDE_FORMAT,
} from "../const";
import { useEffect, useState } from "react";

// Seed input: empty (random) or a whole number of up to 9 digits.
export const SEED_PATTERN = /^\d{0,9}$/;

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
const toDownloadEntry = ({ id, alt, seed, size, savedAt }, blob) => ({
  id,
  alt,
  seed,
  size,
  savedAt,
  type: blob?.type ?? "", // the image's MIME type, used for the saved file's extension
  image: URL.createObjectURL(blob),
});

const PollinationsProvider = ({ children }) => {
  const data = useModels();

  const [imagesData, setImagesData] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [text, setText] = useState("");
  const [settings, setSettings] = useState({
    model: "",
    width: "1024",
    height: "1024",
    seed: "",
    ratio: null,
  });

  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      model: data?.models?.at(0)?.name ?? "",
    }));
  }, [data.models]);

  function setRatio(name, value) {
    if (name === "width") {
      const resolution = formatResolution(value, settings.height);
      const ratio = getResolutionName(resolution);
      setSettings({
        ...settings,
        [name]: value,
        ratio,
      });
    }

    if (name === "height") {
      const resolution = formatResolution(settings.width, value);
      const ratio = getResolutionName(resolution);
      setSettings({
        ...settings,
        [name]: value,
        ratio,
      });
    }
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

  function handleClick(ratio) {
    switch (ratio) {
      case TRUE_SQUARE:
        setSettings({
          ...settings,
          width: "1080",
          height: "1080",
          ratio,
        });
        break;
      case STANDARD_WIDESCREEN:
        setSettings({
          ...settings,
          width: "1920",
          height: "1080",
          ratio,
        });
        break;
      case SUPER_ULTRAWIDE:
        setSettings({
          ...settings,
          width: "4300",
          height: "1000",
          ratio,
        });
        break;
      case WIDE_FORMAT:
        setSettings({
          ...settings,
          width: "2880",
          height: "900",
          ratio,
        });
        break;

      default:
        break;
    }
  }

  // Load kept downloads once, merged with any made before the load finished.
  useEffect(() => {
    let cancelled = false;

    loadDownloads()
      .then((records) => {
        if (cancelled) return;
        const saved = records.map((record) => toDownloadEntry(record, record.blob));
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

    const { id, alt, seed, size, savedAt } = entry;
    saveDownload({ id, blob: item.blob, alt, seed, size, savedAt }).catch(warnNotKept);
  }

  function removeDownload(id) {
    const entry = downloads.find((d) => d.id === id);
    if (!entry) return;

    URL.revokeObjectURL(entry.image);
    setDownloads((current) => current.filter((d) => d.id !== id));
    toast.success("Removed from Downloaded", { toastId: `removed-${id}` });

    deleteDownload(id).catch(() => {
      // Nothing was kept when storage is unavailable, so only a real delete failure is reported.
      if (!warnedNotKept) {
        toast.error("Couldn't delete the saved copy; it may come back after a reload.");
      }
    });
  }

  const { handleGenerateImages } = usePrompt(setImagesData);
  // console.log("🚀 ~ PollinationsProvider ~ imagesData:", imagesData)
  // console.log("🚀 ~ PollinationsProvider ~ settings:", settings)

  const contextValue = {
    ...data,
    imagesData,
    text,
    setText,
    settings,
    setSettings,
    handleGenerateImages,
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
