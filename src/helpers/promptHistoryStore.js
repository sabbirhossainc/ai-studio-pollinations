// Keeps each create page's prompt history in IndexedDB (store "prompts" of helpers/idb):
// one record per page, { kind, entries } with entries newest first.
// Both functions reject when IndexedDB is unavailable or a request fails.
import { run } from "./idb";

const STORE = "prompts";

const loadPromptHistory = async (kind) => {
  const record = await run(STORE, "readonly", (store) => store.get(kind));
  return Array.isArray(record?.entries) ? record.entries : [];
};

const savePromptHistory = (kind, entries) =>
  run(STORE, "readwrite", (store) => store.put({ kind, entries }));

export { loadPromptHistory, savePromptHistory };
