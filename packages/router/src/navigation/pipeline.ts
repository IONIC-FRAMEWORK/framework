/**
 * Middleware + guard pipeline for navigation.
 */

import type {
  MatchedRoute,
  NavigationContext,
  NavigationResult,
  Redirect,
  RouteGuard,
  RouteMiddleware,
} from "../types.js";
import { resolveRedirect } from "./redirect.js";

export async function runGuards(
  guards: readonly RouteGuard[],
  ctx: NavigationContext,
): Promise<{ allow: boolean; redirect?: string }> {
  for (const guard of guards) {
    const result = await guard(ctx);
    if (result === true) continue;
    if (result === false) {
      return { allow: false };
    }
    if (result && typeof result === "object" && "redirect" in result) {
      return { allow: false, redirect: resolveRedirect(result.redirect).to };
    }
  }
  return { allow: true };
}

export async function runMiddleware(
  middlewares: readonly RouteMiddleware[],
  ctx: NavigationContext,
  terminal: () => Promise<NavigationResult>,
): Promise<NavigationResult> {
  let index = -1;

  const dispatch = async (i: number): Promise<NavigationResult> => {
    if (i <= index) {
      throw new Error("@ionicfw/router: next() called multiple times");
    }
    index = i;
    const fn = middlewares[i];
    if (!fn) return terminal();
    return fn(ctx, () => dispatch(i + 1));
  };

  return dispatch(0);
}

export function collectRouteGuards(match: MatchedRoute | null): RouteGuard[] {
  if (!match?.route.guard) return [];
  return [match.route.guard];
}

export function collectRouteMiddleware(
  match: MatchedRoute | null,
): RouteMiddleware[] {
  if (!match?.route.middleware) return [];
  return [...match.route.middleware];
}

export function normalizeHookResult(
  result: void | false | { redirect: Redirect },
): { allow: boolean; redirect?: string } {
  if (result === false) return { allow: false };
  if (result && typeof result === "object" && "redirect" in result) {
    return { allow: false, redirect: resolveRedirect(result.redirect).to };
  }
  return { allow: true };
}
