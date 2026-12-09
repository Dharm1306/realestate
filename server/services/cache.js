const store = new Map();
const stats = { hits: 0, misses: 0 };

export function cacheGet(key) {
  const entry = store.get(key);
  if (!entry) {
    stats.misses += 1;
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    stats.misses += 1;
    return null;
  }
  stats.hits += 1;
  return entry.value;
}

export function cacheSet(key, value, ttlMs = 60_000) {
  if (store.size > 500) {
    const oldestKey = store.keys().next().value;
    store.delete(oldestKey);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function invalidateCachePrefix(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function getCacheStats() {
  const total = stats.hits + stats.misses;
  return {
    entries: store.size,
    hits: stats.hits,
    misses: stats.misses,
    hitRate: total > 0 ? Number((stats.hits / total).toFixed(3)) : 0,
  };
}
