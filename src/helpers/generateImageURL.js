const generateImageURL = ({ prompt, model, width, height }) => {
  const encodedPrompt = encodeURIComponent(prompt); // optional encoding

  const url = `${
    import.meta.env.VITE_POLLINATIONS_BASE_URL
  }/prompt/${encodedPrompt}?model=${model}&width=${width}&height=${height}&nologo=true`;

  return model && prompt.length > 0 ? url : null;
};

export default generateImageURL;
