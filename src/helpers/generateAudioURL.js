// Speech for `prompt` from a text-to-speech model. `voice` is left out when empty
// (the model has no voice list). The API's default format (mp3) applies.
const generateAudioURL = ({ prompt, model, voice, seed }) => {
  const encodedPrompt = encodeURIComponent(prompt);
  const params = new URLSearchParams({ model });
  if (voice) params.set("voice", voice);
  if (seed !== "" && seed != null) params.set("seed", seed);

  const url = `${
    import.meta.env.VITE_POLLINATIONS_BASE_URL
  }/audio/${encodedPrompt}?${params}`;

  return model && prompt ? url : null;
};

export default generateAudioURL;
