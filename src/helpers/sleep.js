// Resolves after `ms`, or early (without rejecting) when `signal` aborts.
const sleep = (ms, signal) =>
  new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }

    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    };

    const timer = setTimeout(done, ms);
    signal?.addEventListener("abort", done, { once: true });
  });

export default sleep;
