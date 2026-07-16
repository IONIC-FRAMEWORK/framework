/**
 * Prefetch route modules for faster subsequent navigation.
 */

import { matchRoutes } from "../match/matcher.js";
import type { RouteRecord } from "../types.js";
import { stripBase } from "../navigation/redirect.js";

const cache = new WeakMap<RouteRecord, Promise<unknown>>();

export async function prefetchRoute(
  routes: readonly RouteRecord[],
  to: string,
  base?: string,
): Promise<void> {
  const pathname = stripBase(base, to.split("?")[0] ?? to);
  const match = matchRoutes(routes, pathname);
  if (!match) return;
  const { route } = match;
  if (!route.lazy) return;
  let pending = cache.get(route);
  if (!pending) {
    pending = route.lazy().then((mod) => {
      // Attach loaded module for subsequent navigations
      (route as { module?: unknown }).module = mod;
      return mod;
    });
    cache.set(route, pending);
  }
  await pending;
}

export function clearPrefetchCache(): void {
  // WeakMap clears as routes are GC'd — explicit no-op export for tests
}
