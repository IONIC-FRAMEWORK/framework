/**
 * Core IonicRouter — navigation, hooks, guards, middleware, prefetch.
 * No SSR in this package version.
 */

import { matchRoutes } from "../match/matcher.js";
import { createMemoryHistory, toHref } from "../history/history.js";
import { prefetchRoute } from "../prefetch/prefetch.js";
import { applyMetaToDocument, loadRouteModule, resolveMeta } from "../metadata/metadata.js";
import {
  normalizeHookResult,
  runGuards,
  runMiddleware,
} from "./pipeline.js";
import { joinBase, resolveRedirect, stripBase } from "./redirect.js";
import type {
  HistoryAdapter,
  IonicRouter,
  LocationInfo,
  MatchedRoute,
  NavigationContext,
  NavigationHook,
  NavigationResult,
  RouteParams,
  RouterOptions,
} from "../types.js";

function toLocation(
  pathname: string,
  search: string,
  hash: string,
): LocationInfo {
  return {
    pathname,
    search,
    hash,
    href: toHref({ pathname, search, hash }),
  };
}

export function createRouter(options: RouterOptions): IonicRouter {
  const routes = [...options.routes].sort(
    (a, b) => b.score - a.score || a.path.localeCompare(b.path),
  );
  const history: HistoryAdapter =
    options.history ?? createMemoryHistory("/");
  const base = options.base ?? "/";
  const notFound = options.notFound;

  let currentMatch: MatchedRoute | null = null;
  const beforeHooks: NavigationHook[] = [];
  const afterHooks: NavigationHook[] = [];
  let navDepth = 0;
  let destroyed = false;

  const unlisten = history.listen((loc, action) => {
    if (destroyed) return;
    if (action === "pop") {
      void navigate(loc.pathname + loc.search + loc.hash, "pop", false);
    }
  });

  function locationInfo(): LocationInfo {
    const loc = history.location;
    return toLocation(loc.pathname, loc.search, loc.hash);
  }

  function matchPath(pathname: string): MatchedRoute | null {
    const stripped = stripBase(base, pathname);
    return (
      matchRoutes(routes, stripped) ??
      (notFound
        ? {
            route: notFound,
            params: {},
            pathname: stripped,
          }
        : null)
    );
  }

  async function navigate(
    to: string,
    intent: "push" | "replace" | "pop" | "prefetch",
    updateHistory: boolean,
    state?: unknown,
  ): Promise<NavigationResult> {
    if (destroyed) {
      return { ok: false, match: null, cancelled: true, reason: "destroyed" };
    }

    // Prefetch never contends with navigation
    if (intent === "prefetch") {
      const targetUrl = joinBase(
        base,
        to.startsWith("/") || to.includes("://") ? to : `/${to}`,
      );
      const parsed = new URL(targetUrl, "http://ionic.local");
      const pathname = parsed.pathname || "/";
      await prefetchRoute(routes, pathname, base);
      return { ok: true, match: matchPath(pathname) };
    }

    // Concurrent external navigations while one is in flight
    if (navDepth > 0) {
      return { ok: false, match: currentMatch, cancelled: true, reason: "busy" };
    }

    navDepth++;
    try {
      return await runNavigation(to, intent, updateHistory, state);
    } finally {
      navDepth--;
    }
  }

  async function runNavigation(
    to: string,
    intent: "push" | "replace" | "pop",
    updateHistory: boolean,
    state?: unknown,
    redirectHops = 0,
  ): Promise<NavigationResult> {
    if (redirectHops > 16) {
      return {
        ok: false,
        match: currentMatch,
        cancelled: true,
        reason: "redirect-loop",
      };
    }

    const targetUrl = joinBase(
      base,
      to.startsWith("/") || to.includes("://") ? to : `/${to}`,
    );
    const parsed = new URL(targetUrl, "http://ionic.local");
    const pathname = parsed.pathname || "/";
    const location = toLocation(pathname, parsed.search, parsed.hash);
    const toMatch = matchPath(pathname);

    const ctx: NavigationContext = {
      from: currentMatch,
      to: toMatch,
      location,
      params: toMatch?.params ?? {},
      intent,
    };

    const followRedirect = (target: string) =>
      runNavigation(target, "replace", true, undefined, redirectHops + 1);

    // Global before hooks
    for (const hook of beforeHooks) {
      const result = normalizeHookResult(await hook(ctx));
      if (!result.allow) {
        if (result.redirect) return followRedirect(result.redirect);
        return {
          ok: false,
          match: currentMatch,
          cancelled: true,
          reason: "beforeEach",
        };
      }
    }

    // Built-in redirect on route record
    if (toMatch?.route.redirect) {
      const r = resolveRedirect(
        typeof toMatch.route.redirect === "function"
          ? toMatch.route.redirect()
          : toMatch.route.redirect,
      );
      if (!r.external) return followRedirect(r.to);
    }

    // Load lazy module (code splitting)
    let activeGuard = toMatch?.route.guard;
    let activeMiddleware = toMatch?.route.middleware
      ? [...toMatch.route.middleware]
      : undefined;
    let activeMeta = toMatch?.route.meta;

    if (toMatch) {
      const mod = await loadRouteModule(toMatch);
      if (mod?.redirect) {
        const r = resolveRedirect(
          typeof mod.redirect === "function" ? mod.redirect() : mod.redirect,
        );
        if (!r.external) return followRedirect(r.to);
      }
      if (mod?.guard && !activeGuard) activeGuard = mod.guard;
      if (mod?.middleware && !activeMiddleware) {
        activeMiddleware = Array.isArray(mod.middleware)
          ? [...mod.middleware]
          : [mod.middleware];
      }
      if (mod?.meta && !activeMeta) {
        activeMeta =
          typeof mod.meta === "function" ? await mod.meta() : mod.meta;
        (toMatch.route as { meta?: typeof activeMeta }).meta = activeMeta;
      }
    }

    const guards = activeGuard ? [activeGuard] : [];
    const guardResult = await runGuards(guards, ctx);
    if (!guardResult.allow) {
      if (guardResult.redirect) return followRedirect(guardResult.redirect);
      return {
        ok: false,
        match: currentMatch,
        cancelled: true,
        reason: "guard",
      };
    }

    const middlewares = activeMiddleware ?? [];

    const finish = async (): Promise<NavigationResult> => {
      if (updateHistory) {
        const href = location.href;
        if (intent === "replace" || redirectHops > 0) history.replace(href, state);
        else if (intent === "push") history.push(href, state);
      }

      currentMatch = toMatch;

      const meta = await resolveMeta(toMatch);
      applyMetaToDocument(meta);

      const done: NavigationResult = {
        ok: true,
        match: toMatch,
        ...(toMatch
          ? redirectHops > 0
            ? { redirectedTo: pathname }
            : {}
          : { reason: "not-found" }),
      };

      for (const hook of afterHooks) {
        await hook({ ...ctx, from: ctx.from, to: currentMatch });
      }

      return done;
    };

    if (middlewares.length === 0) return finish();
    return runMiddleware(middlewares, ctx, finish);
  }

  // Initial sync match (no history write)
  currentMatch = matchPath(history.location.pathname);

  const router: IonicRouter = {
    async push(to, options) {
      return navigate(
        to,
        options?.replace ? "replace" : "push",
        true,
        options?.state,
      );
    },
    async replace(to, state) {
      return navigate(to, "replace", true, state);
    },
    back() {
      history.back();
    },
    forward() {
      history.forward();
    },
    go(delta) {
      history.go(delta);
    },
    params(): RouteParams {
      return currentMatch?.params ?? {};
    },
    current() {
      return {
        location: locationInfo(),
        match: currentMatch,
      };
    },
    match(pathname: string) {
      return matchPath(pathname);
    },
    list() {
      return routes;
    },
    async prefetch(to: string) {
      await navigate(to, "prefetch", false);
    },
    beforeEach(hook) {
      beforeHooks.push(hook);
      return () => {
        const i = beforeHooks.indexOf(hook);
        if (i >= 0) beforeHooks.splice(i, 1);
      };
    },
    afterEach(hook) {
      afterHooks.push(hook);
      return () => {
        const i = afterHooks.indexOf(hook);
        if (i >= 0) afterHooks.splice(i, 1);
      };
    },
    destroy() {
      destroyed = true;
      unlisten();
      beforeHooks.length = 0;
      afterHooks.length = 0;
    },
  };

  return router;
}
