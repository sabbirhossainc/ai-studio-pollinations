import { useContext } from "react";
import { PollinationsContext } from "../contexts";

// One shape for every create page ("image", "audio" or "text"):
// { kind, models, loading, error, settings, handleChange, prompt, setPrompt, results,
//   generate, isGenerating, stop }. The image page's fields keep their own names in the
// context, so they are mapped here.
const useCreatePage = (kind) => {
  const context = useContext(PollinationsContext);

  if (kind === "audio") return context.audioPage;
  if (kind === "text") return context.textPage;

  const {
    models,
    loading,
    error,
    settings,
    handleChange,
    text,
    setText,
    imagesData,
    handleGenerateImages,
    isGenerating,
    stopGeneration,
  } = context;

  return {
    kind: "image",
    models,
    loading,
    error,
    settings,
    handleChange,
    prompt: text,
    setPrompt: setText,
    results: imagesData,
    generate: () => (text ? handleGenerateImages(settings, text) : undefined),
    isGenerating,
    stop: stopGeneration,
  };
};

export default useCreatePage;
