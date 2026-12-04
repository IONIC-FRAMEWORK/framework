/**
 * High-performance pathname → route matching.
 *
 * Strategy: pre-sorted RouteRecords by specificity; sequential segment match.
 * For large trees a radix trie can replace the linear scan — API stays stable.
 */

import type { MatchedRoute, PathSegment, RouteParams, RouteRecord } from "../types.js";

function safeDecode(part: string): string | null {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

function matchSegments(
  segments: readonly PathSegment[],
  parts: readonly string[],
): RouteParams | null {
  const params: Record<string, string | string[]> = {};
  let i = 0;
  let j = 0;

  while (i < segments.length) {
    const seg = segments[i]!;

    if (seg.kind === "static") {
      if (j >= parts.length || parts[j] !== seg.value) return null;
      i++;
      j++;
      continue;
    }

    if (seg.kind === "dynamic") {
      if (j >= parts.length || parts[j] === "") return null;
      const decoded = safeDecode(parts[j]!);
      if (decoded === null) return null;
      params[seg.value] = decoded;
      i++;
      j++;
      continue;
    }

    if (seg.kind === "catchAll") {
      if (j >= parts.length) return null;
      const decoded = parts.slice(j).map(safeDecode);
      if (decoded.includes(null)) return null;
      params[seg.value] = decoded as string[];
      return params;
    }

    if (seg.kind === "optionalCatchAll") {
      const decoded = parts.slice(j).map(safeDecode);
      if (decoded.includes(null)) return null;
      params[seg.value] = decoded as string[];
      return params;
    }

    return null;
  }

  if (j !== parts.length) return null;
  return params;
}

export function splitPathname(pathname: string): string[] {
  const clean = pathname.split("?")[0]!.split("#")[0]!;
  if (clean === "/" || clean === "") return [];
  // split + filter already drops leading/trailing/duplicate slashes. Avoid /\/+$/ here:
  // it backtracks quadratically on long slash runs in attacker-controlled URLs (ReDoS).
  return clean.split("/").filter(Boolean);
}

/**
 * Match a pathname against a pre-sorted route table.
 * Returns the first (most specific) match.
 */
export function matchRoutes(routes: readonly RouteRecord[], pathname: string): MatchedRoute | null {
  const parts = splitPathname(pathname);
  for (let i = 0; i < routes.length; i++) {
    const route = routes[i]!;
    const params = matchSegments(route.segments, parts);
    if (params) {
      return {
        route,
        params,
        pathname: pathname.split("?")[0]!.split("#")[0] || "/",
      };
    }
  }
  return null;
}

/**
 * Compatibility helper used by Phase 1 API.
 */
export function matchRoute(routes: readonly RouteRecord[], pathname: string): RouteRecord | null {
  return matchRoutes(routes, pathname)?.route ?? null;
}
