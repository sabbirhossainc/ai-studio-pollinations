const generateImageURL = ({ prompt, model, width, height, seed }) => {
  const encodedPrompt = encodeURIComponent(prompt);
  const params = new URLSearchParams({
    model,
    width,
    height,
    seed,
    nologo: "true",
  });

  const url = `${
    import.meta.env.VITE_POLLINATIONS_BASE_URL
  }/image/${encodedPrompt}?${params}`;

  return model && prompt ? url : null;
};

export default generateImageURL;
