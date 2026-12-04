/**
 * File-path → route pattern parser (zero-config).
 *
 * Supports:
 * - page.tsx / index.tsx → directory index
 * - about.tsx → /about
 * - users/[id].tsx → /users/:id
 * - docs/[...slug].tsx → /docs/*slug
 * - docs/[[...slug]].tsx → /docs/*slug? (optional catch-all)
 * - (group)/… → URL-invisible route groups
 * - nested layout.tsx chains
 */

import type { LazyModule, PathSegment, RouteRecord } from "../types.js";

const LAYOUT_FILES = ["layout.tsx", "layout.ts", "layout.jsx", "layout.js"] as const;

const NON_ROUTE_BASENAMES = new Set([
  "layout",
  "middleware",
  "loading",
  "error",
  "template",
  "not-found",
  "route", // HTTP handler colocated — not a page route
]);

export function normalizeFilePath(file: string): string {
  return file
    .replace(/\\/g, "/")
    .replace(/^\.?\/*/, "")
    .replace(/^app\//, "");
}

export function isLayoutFile(file: string): boolean {
  const base = normalizeFilePath(file).split("/").pop() ?? "";
  return LAYOUT_FILES.includes(base as (typeof LAYOUT_FILES)[number]);
}

export function isPageFile(file: string): boolean {
  const norm = normalizeFilePath(file);
  if (!/\.(tsx|ts|jsx|js)$/.test(norm)) return false;
  const base = (norm.split("/").pop() ?? "").replace(/\.(tsx|ts|jsx|js)$/, "");
  if (base.startsWith("_")) return false;
  if (NON_ROUTE_BASENAMES.has(base)) return false;
  // Skip private folders
  if (norm.split("/").some((p) => p.startsWith("_"))) return false;
  return true;
}

/**
 * Parse a single path token into a PathSegment.
 * Tokens may include extension already stripped.
 */
export function parseSegmentToken(token: string): PathSegment | null {
  if (!token || (token.startsWith("(") && token.endsWith(")"))) {
    return null; // route group — invisible
  }

  // Optional catch-all: [[...slug]]
  const optional = /^\[\[\.\.\.([^\]]+)\]\]$/.exec(token);
  if (optional) {
    return { kind: "optionalCatchAll", value: optional[1]! };
  }

  // Catch-all: [...slug]
  const catchAll = /^\[\.\.\.([^\]]+)\]$/.exec(token);
  if (catchAll) {
    return { kind: "catchAll", value: catchAll[1]! };
  }

  // Dynamic: [id]
  const dynamic = /^\[([^\]]+)\]$/.exec(token);
  if (dynamic) {
    return { kind: "dynamic", value: dynamic[1]! };
  }

  return { kind: "static", value: token };
}

/**
 * Convert a URL pattern string into segments.
 * e.g. "/users/:id" or "/docs/*slug"
 */
export function parsePattern(pattern: string): PathSegment[] {
  let end = pattern.length;
  while (end > 0 && pattern.charCodeAt(end - 1) === 47 /* "/" */) end--; // linear; no regex backtracking
  const clean = pattern.slice(0, end) || "/";
  if (clean === "/") return [];
  const parts = clean.replace(/^\//, "").split("/");
  const segments: PathSegment[] = [];
  for (const part of parts) {
    if (part.startsWith("*")) {
      const name = part.slice(1) || "slug";
      const optional = name.endsWith("?");
      segments.push({
        kind: optional ? "optionalCatchAll" : "catchAll",
        value: optional ? name.slice(0, -1) : name,
      });
    } else if (part.startsWith(":")) {
      segments.push({ kind: "dynamic", value: part.slice(1) });
    } else {
      const parsed = parseSegmentToken(part);
      if (parsed) segments.push(parsed);
    }
  }
  return segments;
}

/**
 * Specificity score — higher matches first.
 * Static ≫ dynamic ≫ catch-all ≫ optional catch-all.
 */
export function scoreRoute(segments: readonly PathSegment[]): number {
  let score = 0;
  for (const seg of segments) {
    switch (seg.kind) {
      case "static":
        score += 1000;
        break;
      case "dynamic":
        score += 100;
        break;
      case "catchAll":
        score += 10;
        break;
      case "optionalCatchAll":
        score += 1;
        break;
    }
  }
  // Prefer more specific (longer static depth) tie-break via length
  score += segments.length;
  return score;
}

/**
 * Build layout chain for a page file by walking ancestors for layout.* files.
 */
export function resolveLayouts(
  pageFile: string,
  allFiles: readonly string[] | ReadonlySet<string>,
): string[] {
  const fileSet =
    allFiles instanceof Set ? allFiles : new Set([...allFiles].map(normalizeFilePath));
  const norm = normalizeFilePath(pageFile);
  const parts = norm.split("/").filter(Boolean);
  const dirs = parts.slice(0, -1);
  const layouts: string[] = [];

  for (const name of LAYOUT_FILES) {
    if (fileSet.has(name)) layouts.push(name);
  }

  let acc = "";
  for (const dir of dirs) {
    acc = acc ? `${acc}/${dir}` : dir;
    for (const name of LAYOUT_FILES) {
      const rel = `${acc}/${name}`;
      if (fileSet.has(rel) && !layouts.includes(rel)) {
        layouts.push(rel);
      }
    }
  }

  return layouts;
}

/**
 * Map an app-relative file path to a URL pattern + segments.
 * Returns null for non-page files.
 */
export function filePathToRoute(file: string): {
  path: string;
  segments: PathSegment[];
  groups: string[];
} | null {
  if (!isPageFile(file)) return null;

  const norm = normalizeFilePath(file);
  const withoutExt = norm.replace(/\.(tsx|ts|jsx|js)$/, "");
  const rawParts = withoutExt.split("/").filter(Boolean);

  const groups: string[] = [];
  const segmentTokens: string[] = [];

  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i]!;
    if (part.startsWith("(") && part.endsWith(")")) {
      groups.push(part.slice(1, -1));
      continue;
    }
    // page / index at leaf → contribute no URL segment
    if (i === rawParts.length - 1 && (part === "page" || part === "index")) {
      continue;
    }
    segmentTokens.push(part);
  }

  const segments: PathSegment[] = [];
  for (const token of segmentTokens) {
    const seg = parseSegmentToken(token);
    if (seg) segments.push(seg);
  }

  const path =
    segments.length === 0
      ? "/"
      : `/${segments
          .map((s) => {
            if (s.kind === "static") return s.value;
            if (s.kind === "dynamic") return `:${s.value}`;
            if (s.kind === "catchAll") return `*${s.value}`;
            return `*${s.value}?`;
          })
          .join("/")}`;

  return { path, segments, groups };
}

export function createRouteRecord(
  file: string,
  allFiles: readonly string[] | ReadonlySet<string>,
  extras?: {
    lazy?: LazyModule;
    module?: RouteRecord["module"];
    meta?: RouteRecord["meta"];
    redirect?: RouteRecord["redirect"];
    guard?: RouteRecord["guard"];
    middleware?: RouteRecord["middleware"];
  },
): RouteRecord | null {
  const parsed = filePathToRoute(file);
  if (!parsed) return null;

  const record: RouteRecord = {
    path: parsed.path,
    file: normalizeFilePath(file),
    segments: parsed.segments,
    score: scoreRoute(parsed.segments),
    layouts: resolveLayouts(file, allFiles),
    groups: parsed.groups,
    ...(extras?.lazy ? { lazy: extras.lazy } : {}),
    ...(extras?.module ? { module: extras.module } : {}),
    ...(extras?.meta ? { meta: extras.meta } : {}),
    ...(extras?.redirect ? { redirect: extras.redirect } : {}),
    ...(extras?.guard ? { guard: extras.guard } : {}),
    ...(extras?.middleware ? { middleware: extras.middleware } : {}),
  };

  return record;
}

export interface ParseRoutesOptions {
  readonly lazyLoaders?: Readonly<Record<string, LazyModule>>;
}

/**
 * Compile a file list into sorted RouteRecords.
 */
export function parseRoutesFromFiles(
  files: readonly string[],
  options: ParseRoutesOptions = {},
): RouteRecord[] {
  const normalized = files.map(normalizeFilePath);
  const fileSet = new Set(normalized);
  const routes: RouteRecord[] = [];
  const loaders = options.lazyLoaders ?? {};

  for (const file of normalized) {
    const lazy = loaders[file] ?? loaders[`app/${file}`];
    const record = createRouteRecord(file, fileSet, lazy ? { lazy } : undefined);
    if (record) routes.push(record);
  }

  routes.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
  return routes;
}
