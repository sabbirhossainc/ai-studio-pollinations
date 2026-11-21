// The app's one IndexedDB connection (database "ai-studio"), shared by every store helper.
// Version 2 added the `prompts` store; upgrading creates any missing store and keeps the
// existing records. Every function returns a promise that rejects when IndexedDB is
// unavailable or a request fails, so callers have one error path.

const DB_NAME = "ai-studio";
const DB_VERSION = 2;
const STORES = {
  downloads: { keyPath: "id" },
  prompts: { keyPath: "kind" },
};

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
      for (const [name, options] of Object.entries(STORES)) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, options);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      // Let a newer version of the app (another tab) upgrade without being blocked.
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("IndexedDB open was blocked"));
  });

  // Let a later call retry after a failed open.
  dbPromise.catch(() => {
    dbPromise = null;
  });

  return dbPromise;
};

// Runs one request on `storeName` in a transaction and resolves when it completes.
const run = async (storeName, mode, makeRequest) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const request = makeRequest(tx.objectStore(storeName));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error || request.error);
    tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
  });
};

export { openDb, run };
