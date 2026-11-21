import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { NO_MODEL_MESSAGE, SEED_PATTERN } from "../const";
import { pickDefaultModel } from "../helpers";
import useBatch from "./useBatch";
import useModels from "./useModels";

// State for one non-image create page (audio or text): its model list, settings, prompt,
// results and batch. Returns the page shape that useCreatePage hands to components.
// - withModel(settings, model): the settings after `model` is selected (audio also picks
//   that model's default voice); used when the list arrives and when the user picks a model
const useMediaPage = ({
  kind,
  modelsPath,
  toModels,
  modelOptions,
  initialSettings,
  withModel = (settings, model) => ({ ...settings, model: model?.name ?? "" }),
  count,
  buildUrl,
  readResult,
}) => {
  const { models, loading, error } = useModels(modelsPath, toModels, modelOptions);
  const [settings, setSettings] = useState(initialSettings);
  const [prompt, setPrompt] = useState("");
  const [results, setResults] = useState([]);
  const { start, isGenerating, stop } = useBatch(setResults, {
    kind,
    count,
    buildUrl,
    readResult,
  });

  // The most cost-effective model is the default once the list arrives.
  useEffect(() => {
    setSettings((prev) => withModel(prev, pickDefaultModel(models)));
    // withModel is fixed per page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [models]);

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "model") {
      setSettings(withModel(settings, models.find((m) => m.name === value)));
      return;
    }
    // Empty (random) or a whole number of up to 9 digits; any other input is ignored.
    if (name === "seed" && !SEED_PATTERN.test(value)) return;

    setSettings({ ...settings, [name]: value });
  }

  // Cancels this page's running batch and starts a new one, unless no model is selected:
  // then nothing on the page changes.
  const generate = () => {
    if (!prompt) return;
    if (!settings.model) {
      toast.error(NO_MODEL_MESSAGE, { toastId: "no-model" });
      return;
    }
    return start({ ...settings, prompt });
  };

  return {
    kind,
    models,
    loading,
    error,
    settings,
    handleChange,
    prompt,
    setPrompt,
    results,
    generate,
    isGenerating,
    stop,
  };
};

export default useMediaPage;
