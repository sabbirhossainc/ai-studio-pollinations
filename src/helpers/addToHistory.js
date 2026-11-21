export const HISTORY_LIMIT = 50;

// A prompt history (newest first) after `text` is submitted: `text` becomes the newest entry,
// an equal older entry is dropped, and only the `limit` newest are kept. Blank text is ignored.
const addToHistory = (entries, text, limit = HISTORY_LIMIT) => {
  if (typeof text !== "string" || text.trim() === "") return entries;
  return [text, ...entries.filter((entry) => entry !== text)].slice(0, limit);
};

export default addToHistory;
