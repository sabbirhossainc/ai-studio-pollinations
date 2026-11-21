// Aborts the request when `signal` aborts or after `timeout` ms, whichever comes first.
const fetchWithTimeout = (url, { signal, timeout = 10000, headers } = {}) => {
  const timeoutSignal = AbortSignal.timeout(timeout);
  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  return fetch(url, { signal: combinedSignal, headers });
};

export default fetchWithTimeout;
