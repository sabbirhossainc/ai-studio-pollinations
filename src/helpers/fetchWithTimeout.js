const fetchWithTimeout = (url, timeout = 10000) => {
  return Promise.race([
    fetch(url),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Unable to load!")), timeout)
    ),
  ]);
};

export default fetchWithTimeout;
