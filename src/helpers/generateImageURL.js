const generateImageURL = ({ prompt, model, width, height }) => {
  const encodedPrompt = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 1000000);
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
