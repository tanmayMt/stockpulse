/**
 * Simple in-memory TTL cache with request deduplication.
 */
class MemoryCache {
  constructor() {
    this.store = new Map();
    this.inFlight = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      // Keep stale entry available for fallback reads
      return { ...entry, stale: true };
    }
    return { ...entry, stale: false };
  }

  set(key, value, ttlSeconds) {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
      cachedAt: new Date().toISOString(),
    });
  }

  getFresh(key) {
    const entry = this.get(key);
    if (!entry || entry.stale) return null;
    return entry;
  }

  getStale(key) {
    const entry = this.store.get(key);
    return entry || null;
  }

  /**
   * Deduplicate concurrent identical async work.
   */
  async dedupe(key, fn) {
    if (this.inFlight.has(key)) {
      return this.inFlight.get(key);
    }
    const promise = Promise.resolve()
      .then(fn)
      .finally(() => {
        this.inFlight.delete(key);
      });
    this.inFlight.set(key, promise);
    return promise;
  }

  clear() {
    this.store.clear();
    this.inFlight.clear();
  }
}

const cache = new MemoryCache();

module.exports = { cache, MemoryCache };
