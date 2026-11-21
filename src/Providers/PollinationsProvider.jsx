import { PollinationsContext } from "../contexts";
import { useModels, usePrompt } from "../hooks";

import { formatResolution, getResolutionName } from "../helpers";

import {
  STANDARD_WIDESCREEN,
  SUPER_ULTRAWIDE,
  TRUE_SQUARE,
  WIDE_FORMAT,
} from "../const";
import { useEffect, useRef, useState } from "react";

// Seed input: empty (random) or a whole number of up to 9 digits.
export const SEED_PATTERN = /^\d{0,9}$/;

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

  // Read by usePrompt when releasing object URLs, so it always sees the latest downloads.
  const downloadsRef = useRef(downloads);
  useEffect(() => {
    downloadsRef.current = downloads;
  }, [downloads]);

  const { handleGenerateImages } = usePrompt(setImagesData, downloadsRef);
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
    setDownloads,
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
