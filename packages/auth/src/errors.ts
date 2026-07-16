/**
 * Auth-specific error helpers.
 */

import { IonicError } from "@ionicfw/shared";

export const AUTH_NOT_IMPLEMENTED_CODE = "IONIC_AUTH_NOT_IMPLEMENTED";

export const AUTH_NOT_IMPLEMENTED_MESSAGE =
  "Authentication module is not implemented yet. Coming in future versions.";

/**
 * Throw the standard Phase 9 placeholder error.
 * TODO(Phase 9): remove once real providers / session / JWT ship.
 */
export function authNotImplemented(feature?: string): never {
  const detail = feature ? ` (${feature})` : "";
  throw new IonicError(
    AUTH_NOT_IMPLEMENTED_CODE,
    `${AUTH_NOT_IMPLEMENTED_MESSAGE}${detail}`,
  );
}
