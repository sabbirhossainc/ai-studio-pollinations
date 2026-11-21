// Keeps downloaded images in the browser's IndexedDB so the Downloaded page survives a reload.
// Records: { id, blob, alt, seed, size, savedAt }. Every function returns a promise that
// rejects when IndexedDB is unavailable or a request fails, so callers have one error path.

const DB_NAME = "ai-studio";
const DB_VERSION = 1;
const STORE = "downloads";

let dbPromise = null;

const openDb = () => {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined" || !indexedDB) {
      reject(new Error("IndexedDB is not available"));
      return;
    }

    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("IndexedDB open was blocked"));
  });

  // Let a later call retry after a failed open.
  dbPromise.catch(() => {
    dbPromise = null;
  });

  return dbPromise;
};

// Runs one request in a transaction and resolves when the transaction completes.
const run = async (mode, makeRequest) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = makeRequest(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error || request.error);
    tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
  });
};

const loadDownloads = async () => {
  const records = await run("readonly", (store) => store.getAll());
  return [...(records ?? [])].sort((a, b) => a.savedAt - b.savedAt);
};

const saveDownload = (record) => run("readwrite", (store) => store.put(record));

const deleteDownload = (id) => run("readwrite", (store) => store.delete(id));

export { loadDownloads, saveDownload, deleteDownload };
