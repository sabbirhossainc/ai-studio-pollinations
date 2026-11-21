// Keeps downloads in the browser's IndexedDB (store "downloads" of helpers/idb) so the
// Downloaded page survives a reload. Records: { id, kind, blob, alt, seed, size, savedAt, voice }.
// Every function returns a promise that rejects when IndexedDB is unavailable or a request fails.
import { run } from "./idb";

const STORE = "downloads";

const loadDownloads = async () => {
  const records = await run(STORE, "readonly", (store) => store.getAll());
  return [...(records ?? [])].sort((a, b) => a.savedAt - b.savedAt);
};

const saveDownload = (record) => run(STORE, "readwrite", (store) => store.put(record));

const deleteDownload = (id) => run(STORE, "readwrite", (store) => store.delete(id));

export { loadDownloads, saveDownload, deleteDownload };
