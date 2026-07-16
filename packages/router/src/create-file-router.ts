/**
 * Zero-config file router — discovers routes from an app/ file list or directory.
 */

import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parseRoutesFromFiles } from "./parse/file-path.js";
import { matchRoute as matchRouteRecord } from "./match/matcher.js";
import { createRouter } from "./navigation/router.js";
import { createMemoryHistory } from "./history/history.js";
import type {
  HistoryAdapter,
  IonicRouter,
  LazyModule,
  RouteRecord,
  Router,
} from "./types.js";

export interface FileRouterOptions {
  /** Absolute or relative path to the app directory */
  readonly appDir?: string;
  /** Explicit file list (skip filesystem when provided) */
  readonly files?: readonly string[];
  /** Lazy loaders keyed by normalized app-relative file path */
  readonly lazyLoaders?: Readonly<Record<string, LazyModule>>;
  readonly history?: HistoryAdapter;
  readonly base?: string;
  readonly notFound?: RouteRecord;
}

function walkDir(dir: string, root: string, out: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      walkDir(full, root, out);
    } else if (st.isFile() && /\.(tsx|ts|jsx|js)$/.test(entry)) {
      out.push(relative(root, full).replace(/\\/g, "/"));
    }
  }
}

/**
 * Discover route files under `appDir` (Node). For browsers, pass `files` explicitly.
 */
export function discoverAppFiles(appDir: string): string[] {
  const out: string[] = [];
  walkDir(appDir, appDir, out);
  return out;
}

/**
 * Create a fully configured IonicRouter from an app directory or file list.
 */
export function createFileRouter(
  options: FileRouterOptions | string = {},
): IonicRouter {
  const opts: FileRouterOptions =
    typeof options === "string" ? { appDir: options } : options;

  const files =
    opts.files ?? (opts.appDir ? discoverAppFiles(opts.appDir) : []);

  const routes = parseRoutesFromFiles(files, {
    ...(opts.lazyLoaders ? { lazyLoaders: opts.lazyLoaders } : {}),
  });

  return createRouter({
    routes,
    history: opts.history ?? createMemoryHistory("/"),
    ...(opts.base !== undefined ? { base: opts.base } : {}),
    ...(opts.notFound ? { notFound: opts.notFound } : {}),
  });
}

/** Phase 1-compatible thin wrapper around route table matching */
export function createLegacyRouter(routes: readonly RouteRecord[]): Router {
  return {
    match(pathname: string) {
      const r = matchRouteRecord(routes, pathname);
      if (!r) return null;
      return { path: r.path, file: r.file };
    },
    list() {
      return routes.map((r) => ({ path: r.path, file: r.file }));
    },
  };
}

export { parseRoutesFromFiles };
