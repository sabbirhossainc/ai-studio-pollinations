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

const PollinationsProvider = ({ children }) => {
  const data = useModels();

  const [imagesData, setImagesData] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [text, setText] = useState("");
  const [settings, setSettings] = useState({
    prompt: "",
    model: "",
    width: "1024",
    height: "1024",
    ratio: null,
  });

  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      model: data?.models?.at(0) ?? "",
    }));
  }, [data.models]);

  function setRatio(name, value) {
    if (name === "width") {
      const resolution = formatResolution(value, settings.height);
      const ratio = getResolutionName(resolution);
      setSettings({
        ...settings,
        prompt: "",
        [name]: value.toLowerCase(),
        ratio,
      });
    }

    if (name === "height") {
      const resolution = formatResolution(settings.width, value);
      const ratio = getResolutionName(resolution);
      setSettings({
        ...settings,
        prompt: "",
        [name]: value.toLowerCase(),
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

      default:
        setSettings({
          ...settings,
          prompt: "",
          [name]: value.toLowerCase(),
        });
        break;
    }
  }

  function handleClick(ratio) {
    switch (ratio) {
      case TRUE_SQUARE:
        setSettings({
          ...settings,
          prompt: "",
          width: "1080",
          height: "1080",
          ratio,
        });
        break;
      case STANDARD_WIDESCREEN:
        setSettings({
          ...settings,
          prompt: "",
          width: "1920",
          height: "1080",
          ratio,
        });
        break;
      case SUPER_ULTRAWIDE:
        setSettings({
          ...settings,
          prompt: "",
          width: "4300",
          height: "1000",
          ratio,
        });
        break;
      case WIDE_FORMAT:
        setSettings({
          ...settings,
          prompt: "",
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
