/**
 * Process-local in-memory TTL cache with request coalescing.
 *
 * Trade-offs:
 * - Fast and dependency-free (no Redis) — suitable for a single API instance
 * - Not shared across multiple server replicas; each process keeps its own store
 * - Expired entries remain readable via getStale() so Yahoo outages can serve last-known data
 */
class MemoryCache {
  constructor() {
    this.store = new Map();
    /** @type {Map<string, Promise<unknown>>} in-flight work keyed like cache entries */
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

  /** Return only non-expired entries. */
  getFresh(key) {
    const entry = this.get(key);
    if (!entry || entry.stale) return null;
    return entry;
  }

  /** Return cached value even after TTL expiry (Yahoo fallback path). */
  getStale(key) {
    const entry = this.store.get(key);
    return entry || null;
  }

  /**
   * Deduplicate concurrent identical async work (e.g. many clients hitting the same quote set).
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
