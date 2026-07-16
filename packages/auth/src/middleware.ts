/**
 * Server middleware hooks for @ionicfw/server.
 */

import type { Middleware } from "@ionicfw/server";
import { authNotImplemented } from "./errors.js";
import type { AuthClient } from "./types.js";

/**
 * Soft auth middleware — loads user when possible, always continues.
 * Today always proceeds with next() (no session cookie parsing yet).
 * TODO(Phase 9): read cookie / Bearer JWT → attach to RequestContext.user.
 */
export function createAuthMiddleware(_client: AuthClient): Middleware {
  return async (_request, next) => {
    // Soft path: do not block requests during scaffold.
    // TODO(Phase 9): resolve session/JWT and set RequestContext.user
    return next();
  };
}

/**
 * Hard gate for protected routes — throws until auth engine lands.
 * TODO(Phase 9): return 401 IonicResponse when unauthenticated.
 */
export function requireAuth(_client?: AuthClient): Middleware {
  return async (_request, _next) => {
    authNotImplemented("middleware.requireAuth");
  };
}
