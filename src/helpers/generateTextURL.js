// A plain-text answer to `prompt` from a text model.
const generateTextURL = ({ prompt, model, seed }) => {
  const encodedPrompt = encodeURIComponent(prompt);
  const params = new URLSearchParams({ model });
  if (seed !== "" && seed != null) params.set("seed", seed);

  const url = `${
    import.meta.env.VITE_POLLINATIONS_BASE_URL
  }/text/${encodedPrompt}?${params}`;

  return model && prompt ? url : null;
};

export default generateTextURL;
