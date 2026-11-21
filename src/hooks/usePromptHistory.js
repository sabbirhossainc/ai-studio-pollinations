import { useCallback, useEffect, useState } from "react";
import { addToHistory, loadPromptHistory, savePromptHistory } from "../helpers";

// Per-page history kept for the session, so a page switch (which remounts the prompt bar)
// doesn't read IndexedDB again: { [kind]: { entries, loaded, pending, recorded } }.
const cache = {};

const pageCache = (kind) => {
  if (!cache[kind]) cache[kind] = { entries: [], loaded: false, pending: null, recorded: [] };
  return cache[kind];
};

// Loads the stored history once per page per session. Prompts recorded before the load
// finished are applied on top of the stored list, so none are lost. Storage errors are
// ignored: the history then lasts for the session only.
const ensureLoaded = (kind) => {
  const page = pageCache(kind);
  if (page.loaded) return Promise.resolve(page.entries);
  if (!page.pending) {
    page.pending = loadPromptHistory(kind)
      .catch(() => [])
      .then((stored) => {
        page.entries = page.recorded.reduce(addToHistory, stored);
        page.loaded = true;
        page.recorded = [];
        return page.entries;
      });
  }
  return page.pending;
};

// The prompt history of one create page (`kind`), newest first, and the state of stepping
// through it. `older(currentText)` and `newer()` return the text to show, or null when
// there is nothing to step to. Stepping newer than the newest entry gives back the text
// that was in the bar before recalling started.
const usePromptHistory = (kind) => {
  const [entries, setEntries] = useState(() => pageCache(kind).entries);
  const [index, setIndex] = useState(-1); // -1: not recalling
  const [draft, setDraft] = useState("");

  useEffect(() => {
    let cancelled = false;
    ensureLoaded(kind).then((loaded) => {
      if (!cancelled) setEntries(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [kind]);

  const reset = useCallback(() => setIndex(-1), []);

  const record = useCallback(
    (text) => {
      const page = pageCache(kind);
      const next = addToHistory(page.entries, text);
      if (next === page.entries) return;
      page.entries = next;
      if (!page.loaded) page.recorded.push(text);
      setEntries(next);
      setIndex(-1);
      if (page.loaded) savePromptHistory(kind, next).catch(() => {});
      else ensureLoaded(kind).then((all) => savePromptHistory(kind, all).catch(() => {}));
    },
    [kind]
  );

  const canOlder = index < entries.length - 1;
  const canNewer = index > -1;

  const older = (currentText) => {
    if (!canOlder) return null;
    if (index === -1) setDraft(currentText);
    setIndex(index + 1);
    return entries[index + 1];
  };

  const newer = () => {
    if (!canNewer) return null;
    setIndex(index - 1);
    return index - 1 === -1 ? draft : entries[index - 1];
  };

  return { entries, record, older, newer, canOlder, canNewer, reset };
};

export default usePromptHistory;
