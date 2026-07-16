/**
 * Route metadata / SEO helpers (client-side document updates — no SSR).
 */

import type { MatchedRoute, RouteMeta, RouteModuleExports } from "../types.js";

export async function resolveMeta(
  match: MatchedRoute | null,
): Promise<RouteMeta | null> {
  if (!match) return null;
  if (match.route.meta) return match.route.meta;

  const mod = match.route.module;
  if (!mod?.meta) return null;
  if (typeof mod.meta === "function") {
    return mod.meta();
  }
  return mod.meta;
}

/**
 * Apply metadata to document (browser only). Safe no-op in Node.
 */
export function applyMetaToDocument(meta: RouteMeta | null): void {
  if (!meta || typeof document === "undefined") return;

  if (typeof meta.title === "string") {
    document.title = meta.title;
  }

  upsertMeta("description", meta.description);
  upsertMeta("robots", meta.robots);

  if (meta.canonical && typeof meta.canonical === "string") {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = meta.canonical;
  }

  if (meta.og && typeof meta.og === "object") {
    for (const [key, value] of Object.entries(meta.og)) {
      upsertMeta(`og:${key}`, value, "property");
    }
  }
}

function upsertMeta(
  name: string,
  content: unknown,
  attr: "name" | "property" = "name",
): void {
  if (typeof content !== "string" || typeof document === "undefined") return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

export async function loadRouteModule(
  match: MatchedRoute,
): Promise<RouteModuleExports | undefined> {
  if (match.route.module) return match.route.module;
  if (match.route.lazy) {
    const mod = await match.route.lazy();
    (match.route as { module?: RouteModuleExports }).module = mod;
    return mod;
  }
  return undefined;
}
