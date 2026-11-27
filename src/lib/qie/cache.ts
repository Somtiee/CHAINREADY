type CacheEntry = {
  value: unknown;
  expiresAt: number;
};

const MAX_ENTRIES = 400;
const store = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

function sweep(now: number) {
  for (const [key, entry] of store) {
    if (entry.expiresAt <= now) store.delete(key);
  }

  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}

export function readCache<T>(key: string): T | undefined {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return undefined;
  }
  return entry.value as T;
}

export function writeCache<T>(key: string, value: T, ttlMs: number) {
  const now = Date.now();
  store.set(key, { value, expiresAt: now + Math.max(0, ttlMs) });
  sweep(now);
}

export function deleteCache(key: string) {
  store.delete(key);
}

/**
 * Reads a value from the in-process cache or runs the loader once for
 * concurrent callers. Errors are never cached.
 */
export async function cached<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const hit = readCache<T>(key);
  if (hit !== undefined) return hit;

  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = loader()
    .then((value) => {
      writeCache(key, value, ttlMs);
      return value;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export function clearQieCache() {
  store.clear();
  inflight.clear();
}

export function qieCacheSize() {
  return store.size;
}
