import type { StoredDad } from "./dads";

/**
 * Persistence for user-added dads.
 * localStorage by default; switches to IndexedDB once the list passes
 * IDB_THRESHOLD entries or localStorage runs out of quota.
 */
const LS_KEY = "dadtionary:dads";
const LS_BACKEND = "dadtionary:backend";
const IDB_THRESHOLD = 10_000;
const DB_NAME = "dadtionary";
const STORE = "kv";

function lsGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function lsSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no indexedDB"));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(): Promise<StoredDad[] | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).get(LS_KEY);
    req.onsuccess = () => resolve((req.result as StoredDad[] | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(dads: StoredDad[]): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(dads, LS_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadUserDads(): Promise<StoredDad[]> {
  if (lsGet(LS_BACKEND) === "idb") {
    try {
      return (await idbGet()) ?? [];
    } catch {
      /* fall through to localStorage */
    }
  }
  try {
    const raw = lsGet(LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveUserDads(dads: StoredDad[]): Promise<"localStorage" | "indexedDB"> {
  if (dads.length <= IDB_THRESHOLD && lsSet(LS_KEY, JSON.stringify(dads))) {
    lsSet(LS_BACKEND, "ls");
    return "localStorage";
  }
  await idbSet(dads);
  lsSet(LS_BACKEND, "idb");
  try {
    localStorage.removeItem(LS_KEY);
  } catch {
    /* ignore */
  }
  return "indexedDB";
}
