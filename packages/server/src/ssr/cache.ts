/**
 * In-memory SSR response cache with TTL.
 */

import type { CachePolicy, SSRRenderResult } from "./types.js";

interface CacheEntry {
  readonly result: SSRRenderResult;
  readonly expiresAt: number;
  readonly tags: readonly string[];
}

const store = new Map<string, CacheEntry>();

export function cacheKey(url: string, policy?: CachePolicy): string {
  return policy?.key ?? url;
}

export function getCached(key: string): SSRRenderResult | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.result;
}

export function setCached(
  key: string,
  result: SSRRenderResult,
  policy?: CachePolicy,
): void {
  const ttl = policy?.ttlMs ?? 60_000;
  store.set(key, {
    result,
    expiresAt: Date.now() + ttl,
    tags: policy?.tags ?? [],
  });
}

export function invalidateByTag(tag: string): number {
  let removed = 0;
  for (const [key, entry] of store) {
    if (entry.tags.includes(tag)) {
      store.delete(key);
      removed += 1;
    }
  }
  return removed;
}

export function clearCache(): void {
  store.clear();
}
