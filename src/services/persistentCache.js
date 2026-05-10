import { CACHE_VERSION } from '../utils/constants.js';

const DB_NAME = 'hanzi-reader-cache';
const STORE_NAME = 'records';
const DB_VERSION = 1;
const memoryCache = new Map();
let dbPromise = null;

function createRecordId(namespace, key) {
  return `${CACHE_VERSION}:${namespace}:${key}`;
}

function hashString(value) {
  let hash = 5381;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 33) ^ value.charCodeAt(index);
  }

  return (hash >>> 0).toString(36);
}

function canUseIndexedDB() {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

function canUseLocalStorage() {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function openCacheDb() {
  if (!canUseIndexedDB()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });

  return dbPromise;
}

async function readFromIndexedDB(recordId) {
  const db = await openCacheDb();
  if (!db) return undefined;

  return new Promise((resolve) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(recordId);

    request.onsuccess = () => resolve(request.result?.value);
    request.onerror = () => resolve(undefined);
  });
}

async function writeToIndexedDB(record) {
  const db = await openCacheDb();
  if (!db) return false;

  return new Promise((resolve) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const request = transaction.objectStore(STORE_NAME).put(record);

    request.onsuccess = () => resolve(true);
    request.onerror = () => resolve(false);
  });
}

function getLocalStorageKey(recordId) {
  return `hanzi-reader-cache:${CACHE_VERSION}:${hashString(recordId)}`;
}

function readFromLocalStorage(recordId) {
  if (!canUseLocalStorage()) return undefined;

  try {
    const raw = localStorage.getItem(getLocalStorageKey(recordId));
    const record = raw ? JSON.parse(raw) : null;
    return record?.cacheVersion === CACHE_VERSION ? record.value : undefined;
  } catch {
    return undefined;
  }
}

function writeToLocalStorage(recordId, value) {
  if (!canUseLocalStorage()) return;

  try {
    localStorage.setItem(
      getLocalStorageKey(recordId),
      JSON.stringify({
        cacheVersion: CACHE_VERSION,
        value,
        savedAt: new Date().toISOString(),
      }),
    );
  } catch {
    // Persistent cache is an optimization; storage pressure must not break UI.
  }
}

export function createStableCacheKey(parts) {
  return parts
    .map((part) => String(part ?? '').trim().normalize('NFKC'))
    .join('::');
}

export async function getCachedValue(namespace, key) {
  const recordId = createRecordId(namespace, key);

  if (memoryCache.has(recordId)) {
    return memoryCache.get(recordId);
  }

  const indexedValue = await readFromIndexedDB(recordId);

  if (indexedValue !== undefined) {
    memoryCache.set(recordId, indexedValue);
    return indexedValue;
  }

  const localValue = readFromLocalStorage(recordId);

  if (localValue !== undefined) {
    memoryCache.set(recordId, localValue);
    return localValue;
  }

  return undefined;
}

export async function setCachedValue(namespace, key, value) {
  const recordId = createRecordId(namespace, key);
  const record = {
    id: recordId,
    namespace,
    key,
    cacheVersion: CACHE_VERSION,
    value,
    savedAt: new Date().toISOString(),
  };

  memoryCache.set(recordId, value);
  const savedInIndexedDB = await writeToIndexedDB(record);

  if (!savedInIndexedDB) {
    writeToLocalStorage(recordId, value);
  }

  return value;
}

export async function getOrSetCachedValue(namespace, key, loader) {
  const cachedValue = await getCachedValue(namespace, key);

  if (cachedValue !== undefined) {
    return cachedValue;
  }

  const value = await loader();
  await setCachedValue(namespace, key, value);
  return value;
}
