/**
 * File-based app request handler — match routes under app/ and SSR the page.
 */

import { join, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  discoverAppFiles,
  loadRouteModule,
  matchRoutes,
  parseRoutesFromFiles,
  type RouteModuleExports,
} from "@ionicfw/router";
import { h, type Child } from "@ionicfw/runtime";
import { createJiti } from "jiti";
import { renderPage } from "../ssr/index.js";
import type { Renderable } from "../ssr/types.js";

export interface AppHandlerOptions {
  /** Absolute path to the app/ directory */
  readonly appDir: string;
  /** Optional custom page importer (defaults to jiti for .ts/.tsx) */
  readonly importPage?: (absoluteFile: string) => Promise<RouteModuleExports>;
  readonly notFoundHtml?: string;
}

function defaultNotFound(): Child {
  return h(
    "main",
    null,
    h("h1", null, "404"),
    h("p", null, "Page not found"),
  );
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
      const mod = await import(pathToFileURL(absoluteFile).href);
      return mod as RouteModuleExports;
    }
    const mod = await jiti.import(absoluteFile);
    return mod as RouteModuleExports;
  };
}

/**
 * Build a Fetch handler that maps URL → app/ file route → renderPage HTML.
 */
export function createAppHandler(options: AppHandlerOptions): (
  request: Request,
) => Promise<Response> {
  const { appDir } = options;
  const importPage = options.importPage ?? createDefaultImporter(appDir);
  const files = discoverAppFiles(appDir);

  const lazyLoaders = Object.fromEntries(
    files.map((file) => [
      file,
      async () => importPage(join(appDir, file)),
    ]),
  );

  const routes = parseRoutesFromFiles(files, { lazyLoaders });

  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const pathname = url.pathname || "/";

    // Static assets under /public are not handled here yet.
    const match = matchRoutes(routes, pathname);
    if (!match) {
      const html = (
        await renderPage(defaultNotFound as Renderable, {
          metadata: { title: "Not Found" },
          requestUrl: pathname,
          partialHydration: false,
        })
      ).html;
      return new Response(options.notFoundHtml ?? html, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    const mod = await loadRouteModule(match);
    const page = mod?.default;
    if (typeof page !== "function" && (page === undefined || page === null)) {
      return new Response("Route module has no default export", {
        status: 500,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const titleExport = (mod as RouteModuleExports & { title?: unknown })?.title;
    const title =
      typeof titleExport === "string"
        ? titleExport
        : typeof match.route.meta?.title === "string"
          ? match.route.meta.title
          : "IONIC App";

    const renderable: Renderable =
      typeof page === "function"
        ? (page as () => Child | Promise<Child>)
        : (page as Child);

    const result = await renderPage(renderable, {
      metadata: { title },
      requestUrl: pathname + url.search,
      partialHydration: true,
    });

    return new Response(result.html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  };
}

/** Absolute file URL helper for native ESM imports (compiled .js pages). */
export function fileUrl(absolutePath: string): string {
  return pathToFileURL(absolutePath).href;
}
