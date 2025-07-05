const generateImageURL = ({ prompt, model, width, height }) => {
  const encodedPrompt = encodeURIComponent(prompt); // optional encoding
  const seed = Math.floor(Math.random() * 1000000);
  
  const url = `${
    import.meta.env.VITE_POLLINATIONS_BASE_URL
  }/prompt/${encodedPrompt}?model=${model}&width=${width}&height=${height}&seed=${seed}&nologo=true`;

  return model && prompt ? url : null;
};

export default generateImageURL;
