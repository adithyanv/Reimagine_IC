/**
 * In-memory cache middleware for API responses
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<any>>();

export async function withCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const cached = cache.get(key);

  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  try {
    const data = await fetcher();
    cache.set(key, {
      data,
      expiresAt: now + ttlMs,
    });
    return data;
  } catch (error) {
    // If fetch fails but we have stale data, return it
    if (cached) {
      console.warn(`Fetch failed for cache key "${key}", returning stale data:`, error);
      return cached.data as T;
    }
    throw error;
  }
}

export function invalidateCache(pattern: string): void {
  const regex = new RegExp(pattern);
  const keysToDelete: string[] = [];

  for (const key of cache.keys()) {
    if (regex.test(key)) {
      keysToDelete.push(key);
    }
  }

  keysToDelete.forEach((key) => cache.delete(key));
  if (keysToDelete.length > 0) {
    console.log(`Invalidated ${keysToDelete.length} cache entries matching pattern: ${pattern}`);
  }
}

export function invalidateCacheKey(key: string): void {
  cache.delete(key);
}

export function clearCache(): void {
  const size = cache.size;
  cache.clear();
  console.log(`Cleared ${size} cache entries`);
}

export function getCacheStats(): {
  size: number;
  entries: Array<{ key: string; expiresIn: number }>;
} {
  const now = Date.now();
  const entries = Array.from(cache.entries()).map(([key, entry]) => ({
    key,
    expiresIn: Math.max(0, entry.expiresAt - now),
  }));

  return {
    size: cache.size,
    entries,
  };
}
