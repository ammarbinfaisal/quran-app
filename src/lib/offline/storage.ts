// ---------------------------------------------------------------------------
// Simple IndexedDB wrapper (no external dependencies)
// ---------------------------------------------------------------------------

const DB_NAME = "quran-app";
// Minimum schema version. The actual version may be higher (e.g. written by a
// newer build on the same origin); we never request a lower version than the
// one on disk, which would throw a VersionError.
const MIN_DB_VERSION = 5;
const STORE_NAMES = ["mushaf-pages", "translations", "mushaf-fonts", "morphology", "lemmas", "recitation-audio", "tafsir-surahs"] as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openAt(version?: number): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request =
      version === undefined ? indexedDB.open(DB_NAME) : indexedDB.open(DB_NAME, version);

    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of STORE_NAMES) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name);
        }
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      // Another tab upgrading the schema must not be blocked by us.
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
}

async function openLatest(): Promise<IDBDatabase> {
  // Open at whatever version exists (creates v1 if the DB is new).
  const db = await openAt();
  const missingStore = STORE_NAMES.some((name) => !db.objectStoreNames.contains(name));
  if (!missingStore && db.version >= MIN_DB_VERSION) return db;

  const nextVersion = Math.max(db.version + 1, MIN_DB_VERSION);
  db.close();
  return openAt(nextVersion);
}

export function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = openLatest().catch((error) => {
    dbPromise = null;
    throw error;
  });

  return dbPromise;
}

export async function dbGet<T = unknown>(store: string, key: string): Promise<T> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result as T);
    req.onerror = () => reject(req.error);
  });
}

export async function dbPut<T = unknown>(store: string, key: string, value: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function dbPutMany<T = unknown>(
  store: string,
  entries: Array<[key: string, value: T]>,
): Promise<void> {
  if (entries.length === 0) return;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const os = tx.objectStore(store);

    for (const [key, value] of entries) {
      os.put(value, key);
    }

    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}

export async function dbDelete(store: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function dbGetAllKeys(store: string): Promise<string[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAllKeys();
    req.onsuccess = () => resolve(req.result as string[]);
    req.onerror = () => reject(req.error);
  });
}

export async function dbClear(store: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function dbCount(store: string): Promise<number> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).count();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
