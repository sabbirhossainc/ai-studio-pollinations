import { defaultVoice, generateAudioURL, generateTextURL, toPrice } from "../helpers";

// Configuration of the Create Audio and Create Text pages, passed to useMediaPage.

const RESULTS_PER_PROMPT = 1; // one full-width clip or answer card per prompt

// Audio page: free text-to-speech models (transcription models take audio in; music is paid).
const toSpeechModels = (modelData) =>
  modelData
    .filter(
      (model) =>
        model?.category === "audio" &&
        !model?.paid_only &&
        model?.input_modalities?.includes("text") &&
        model?.output_modalities?.includes("audio")
    )
    .map((model) => ({
      name: model.name,
      title: model.title || model.name,
      voices: Array.isArray(model.voices) ? model.voices : [],
      price: toPrice(model.pricing?.completionAudioTokens), // per audio token
      community: Boolean(model.community),
      health: model.health?.status,
    }));

// Text page: free models in the text category ("decision" models are not chat models).
const toTextModels = (modelData) =>
  modelData
    .filter((model) => model?.category === "text" && !model?.paid_only)
    .map((model) => {
      // Per-token price: prompt plus completion (null when the completion price is missing).
      const completion = toPrice(model.pricing?.completionTextTokens);
      const prompt = toPrice(model.pricing?.promptTextTokens) ?? 0;
      return {
        name: model.name,
        title: model.title || model.name,
        price: completion == null ? null : completion + prompt,
        community: Boolean(model.community),
        health: model.health?.status,
      };
    });

// Selecting a speech model also selects its default voice (first en-US voice, else first).
const withSpeechModel = (settings, model) => ({
  ...settings,
  model: model?.name ?? "",
  voice: defaultVoice(model?.voices),
});

const readAudio = async (response, args) => {
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  return {
    fields: { audio: objectUrl, blob, size: blob.size, voice: args.voice },
    objectUrl,
  };
};

const readText = async (response) => {
  const text = await response.text();
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  return { fields: { text, blob, size: blob.size } };
};

export const AUDIO_PAGE = {
  kind: "audio",
  modelsPath: "/audio/models",
  toModels: toSpeechModels,
  modelOptions: {
    toastId: "audio-models-failed",
    message: "Failed to fetch audio models!",
  },
  initialSettings: { model: "", voice: "", seed: "" },
  withModel: withSpeechModel,
  count: RESULTS_PER_PROMPT,
  buildUrl: (args, seed) => generateAudioURL({ ...args, seed }),
  readResult: readAudio,
};

export const TEXT_PAGE = {
  kind: "text",
  modelsPath: "/text/models",
  toModels: toTextModels,
  modelOptions: {
    toastId: "text-models-failed",
    message: "Failed to fetch text models!",
  },
  initialSettings: { model: "", seed: "" },
  count: RESULTS_PER_PROMPT,
  buildUrl: (args, seed) => generateTextURL({ ...args, seed }),
  readResult: readText,
};
