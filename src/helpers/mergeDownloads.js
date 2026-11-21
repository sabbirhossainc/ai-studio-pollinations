// Combines kept downloads loaded at startup with downloads made before that load finished:
// saved entries first (in savedAt order), then current entries whose id is not saved.
const mergeDownloads = (saved, current) => {
  const ordered = [...(saved ?? [])].sort((a, b) => a.savedAt - b.savedAt);
  const merged = [];
  const seen = new Set();

  for (const item of [...ordered, ...(current ?? [])]) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }

  return merged;
};

export default mergeDownloads;
