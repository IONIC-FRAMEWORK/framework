/**
 * File-based app request handler.
 *
 * Resolution order for every request:
 *   1. Static files from `publicDir` (GET/HEAD only, traversal-safe)
 *   2. API routes   — `app/**\/route.{ts,js}` exporting GET/POST/PUT/PATCH/DELETE
 *   3. Pages        — every other file under `app/` (wrapped in `layout.*` files)
 */

import { createReadStream, realpathSync, statSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { pathToFileURL } from "node:url";
import {
  discoverAppFiles,
  loadRouteModule,
  matchRoutes,
  parseRoutesFromFiles,
  type RouteModuleExports,
  type RouteParams,
  type RouteRecord,
} from "@ionicfw/router";
import { h, type Child, type Component } from "@ionicfw/runtime";
import { createJiti } from "jiti";
import { renderPage } from "../ssr/index.js";
import { isPayloadTooLarge } from "./index.js";
import type { Renderable } from "../ssr/types.js";

export interface AppHandlerOptions {
  /** Absolute path to the app/ directory */
  readonly appDir: string;
  /** Absolute path to a directory of static files served at `/` (optional) */
  readonly publicDir?: string;
  /** Optional custom module importer (defaults to jiti for .ts/.tsx, native import for .js) */
  readonly importPage?: (absoluteFile: string) => Promise<RouteModuleExports>;
  readonly notFoundHtml?: string;
  /** Include error messages in 500 responses. Never enable in production. */
  readonly dev?: boolean;
  /**
   * Reject cross-site POST/PUT/PATCH/DELETE with 403 (CSRF protection). Default true.
   * Set false only for public APIs that authenticate without cookies.
   */
  readonly csrfProtection?: boolean;
  /** Extra origins allowed to make state-changing requests (e.g. "https://app.example.com"). */
  readonly allowedOrigins?: readonly string[];
}

/** Props passed to every page component. */
export interface PageProps {
  readonly params: RouteParams;
  readonly query: Readonly<Record<string, string>>;
  readonly url: string;
}

/** Context passed to API route handlers (`GET`, `POST`, ...). */
export interface RouteContext extends PageProps {
  readonly request: Request;
}

const API_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

const MIME: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8",
};

const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function defaultNotFound(): Child {
  return h("main", null, h("h1", null, "404"), h("p", null, "Page not found"));
}

function createDefaultImporter(appDir: string) {
  // Resolve @ionicfw/* from the app project root (parent of app/).
  const projectRoot = dirname(appDir);
  const ionicAlias = (name: string) =>
    join(projectRoot, "node_modules", "@ionicfw", name, "dist", "index.js");

  const jiti = createJiti(join(projectRoot, "package.json"), {
    interopDefault: true,
    tryNative: false,
    alias: {
      "@ionicfw/runtime": ionicAlias("runtime"),
      "@ionicfw/signals": ionicAlias("signals"),
      "@ionicfw/router": ionicAlias("router"),
      "@ionicfw/server": ionicAlias("server"),
      "@ionicfw/shared": ionicAlias("shared"),
    },
  });
  return async (absoluteFile: string): Promise<RouteModuleExports> => {
    // Production builds emit .js — use native ESM import.
    if (/\.m?js$/i.test(absoluteFile)) {
      return (await import(pathToFileURL(absoluteFile).href)) as RouteModuleExports;
    }
    return (await jiti.import(absoluteFile)) as RouteModuleExports;
  };
}

/**
 * Resolve a URL pathname to a file inside `root`, or null if it escapes the
 * root, contains NUL bytes, is malformed, or is not a regular file.
 */
export function resolveStaticFile(root: string, pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0") || decoded.includes("\\")) return null;
  const rootAbs = resolve(root);
  const candidate = resolve(rootAbs, `.${decoded.startsWith("/") ? decoded : `/${decoded}`}`);
  if (candidate !== rootAbs && !candidate.startsWith(rootAbs + sep)) return null;
  // Do not serve dotfiles (e.g. .env accidentally placed in public/)
  if (
    candidate
      .slice(rootAbs.length)
      .split(sep)
      .some((p) => p.startsWith("."))
  )
    return null;
  try {
    // Cheap rejection first: most requests are not static files.
    if (!statSync(candidate).isFile()) return null;
    // Resolve symlinks: a link inside public/ must not expose files outside it.
    const real = realpathSync.native(candidate);
    const realRoot = realRootOf(rootAbs);
    if (!real.startsWith(realRoot + sep)) return null;
    return real;
  } catch {
    return null;
  }
}

const realRoots = new Map<string, string>();
function realRootOf(root: string): string {
  let real = realRoots.get(root);
  if (real === undefined) {
    real = realpathSync.native(root);
    realRoots.set(root, real);
  }
  return real;
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Cross-site request check for state-changing methods. Browsers always send
 * `Origin` (and usually `Sec-Fetch-Site`) on cross-origin POST/PUT/PATCH/DELETE,
 * so a mismatch means a forged cross-site request (CSRF). Non-browser clients
 * that send neither header are allowed.
 */
export function isCrossSiteRequest(
  request: Request,
  allowedOrigins: readonly string[] = [],
): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) return false;
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (origin && origin !== "null") {
    if (allowedOrigins.includes(origin)) return false;
    return origin !== new URL(request.url).origin;
  }
  if (origin === "null") return true;
  return site === "cross-site";
}

function serveStatic(file: string, method: string): Response {
  const st = statSync(file);
  const headers = new Headers({
    "Content-Type": MIME[extname(file).toLowerCase()] ?? "application/octet-stream",
    "Content-Length": String(st.size),
    "Cache-Control": "public, max-age=3600",
    ...SECURITY_HEADERS,
  });
  if (method === "HEAD") return new Response(null, { status: 200, headers });
  const body = Readable.toWeb(createReadStream(file)) as unknown as ReadableStream;
  return new Response(body, { status: 200, headers });
}

function htmlResponse(html: string, status: number): Response {
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", ...SECURITY_HEADERS },
  });
}

function baseName(file: string): string {
  return (file.split("/").pop() ?? "").replace(/\.(tsx|ts|jsx|js)$/, "");
}

/**
 * Build a Fetch handler that maps URL → static file | API route | page.
 */
export function createAppHandler(
  options: AppHandlerOptions,
): (request: Request) => Promise<Response> {
  const { appDir } = options;
  const importModule = options.importPage ?? createDefaultImporter(appDir);
  const allFiles = discoverAppFiles(appDir);

  const apiFiles = allFiles.filter((f) => baseName(f) === "route");
  const pageFiles = allFiles.filter((f) => baseName(f) !== "route");

  const pageLoaders = Object.fromEntries(
    pageFiles.map((file) => [file, async () => importModule(join(appDir, file))]),
  );
  const pageRoutes = parseRoutesFromFiles(pageFiles, { lazyLoaders: pageLoaders });

  // `a/b/route.ts` is routed as if it were `a/b/index.ts`.
  const apiPseudo = apiFiles.map((f) => ({
    real: f,
    pseudo: f.replace(/route\.(tsx|ts|jsx|js)$/, "index.$1"),
  }));
  const apiLoaders = Object.fromEntries(
    apiPseudo.map(({ real, pseudo }) => [pseudo, async () => importModule(join(appDir, real))]),
  );
  const apiRoutes = parseRoutesFromFiles(
    apiPseudo.map((p) => p.pseudo),
    { lazyLoaders: apiLoaders },
  );

  const layoutImport = (rel: string) => importModule(join(appDir, rel));

  function toProps(params: RouteParams, url: URL): PageProps {
    return {
      params,
      query: Object.fromEntries(url.searchParams.entries()),
      url: url.pathname + url.search,
    };
  }

  async function renderNotFound(): Promise<Response> {
    const html =
      options.notFoundHtml ??
      (
        await renderPage(defaultNotFound as Renderable, {
          metadata: { title: "Not Found" },
          requestUrl: "/404",
          partialHydration: false,
        })
      ).html;
    return htmlResponse(html, 404);
  }

  async function handleApi(
    request: Request,
    url: URL,
    route: RouteRecord,
    params: RouteParams,
  ): Promise<Response> {
    const mod = await loadRouteModule({ route, params, pathname: url.pathname });
    const available = API_METHODS.filter(
      (m) => typeof (mod as Record<string, unknown> | undefined)?.[m] === "function",
    );
    const method = request.method.toUpperCase();
    const lookup = method === "HEAD" ? "GET" : method;
    const handler = (mod as Record<string, unknown> | undefined)?.[lookup];
    if (typeof handler !== "function") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: available.join(", "), ...SECURITY_HEADERS },
      });
    }
    const result: unknown = await (handler as (c: RouteContext) => unknown)({
      request,
      ...toProps(params, url),
    });
    if (result instanceof Response) return result;
    const body = result === undefined ? null : JSON.stringify(result);
    return new Response(method === "HEAD" ? null : body, {
      status: result === undefined ? 204 : 200,
      headers: { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS },
    });
  }

  async function handlePage(url: URL, route: RouteRecord, params: RouteParams): Promise<Response> {
    const mod = await loadRouteModule({ route, params, pathname: url.pathname });
    const page = mod?.default;
    if (page === undefined || page === null) {
      return new Response("Route module has no default export", {
        status: 500,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const props = toProps(params, url);
    const titleExport = (mod as RouteModuleExports & { title?: unknown }).title;
    const title =
      typeof titleExport === "string"
        ? titleExport
        : typeof route.meta?.title === "string"
          ? route.meta.title
          : "IONIC App";

    // Outermost layout first in route.layouts; wrap from the innermost out.
    let tree: Child =
      typeof page === "function" ? h(page as Component, props as never) : (page as Child);
    for (const layoutFile of [...route.layouts].reverse()) {
      const layout = (await layoutImport(layoutFile)).default;
      if (typeof layout === "function") {
        tree = h(layout as Component, props as never, tree);
      }
    }

    const result = await renderPage(() => tree, {
      metadata: { title },
      requestUrl: props.url,
      partialHydration: true,
    });
    return htmlResponse(result.html, 200);
  }

  return async (request: Request): Promise<Response> => {
    try {
      const url = new URL(request.url);
      const method = request.method.toUpperCase();
      const pathname = url.pathname || "/";

      if (options.publicDir && (method === "GET" || method === "HEAD")) {
        const file = resolveStaticFile(options.publicDir, pathname);
        if (file) return serveStatic(file, method);
      }

      if (options.csrfProtection !== false && isCrossSiteRequest(request, options.allowedOrigins)) {
        return new Response("Forbidden: cross-site request", {
          status: 403,
          headers: { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS },
        });
      }

      const apiMatch = matchRoutes(apiRoutes, pathname);
      if (apiMatch) {
        return await handleApi(request, url, apiMatch.route, apiMatch.params);
      }

      const pageMatch = matchRoutes(pageRoutes, pathname);
      if (!pageMatch) return await renderNotFound();
      if (method !== "GET" && method !== "HEAD") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD", ...SECURITY_HEADERS },
        });
      }
      const res = await handlePage(url, pageMatch.route, pageMatch.params);
      return method === "HEAD"
        ? new Response(null, { status: res.status, headers: res.headers })
        : res;
    } catch (error) {
      if (isPayloadTooLarge(error)) {
        return new Response("Payload Too Large", {
          status: 413,
          headers: { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS },
        });
      }
      console.error("[ionic] request failed:", error);
      const detail =
        options.dev && error instanceof Error ? `\n${error.stack ?? error.message}` : "";
      return new Response(`Internal Server Error${detail}`, {
        status: 500,
        headers: { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS },
      });
    }
  };
}

/** Absolute file URL helper for native ESM imports (compiled .js pages). */
export function fileUrl(absolutePath: string): string {
  return pathToFileURL(absolutePath).href;
}
