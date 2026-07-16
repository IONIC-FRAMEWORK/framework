/**
 * Database-specific error helpers.
 */

import { IonicError } from "@ionicfw/shared";

export const DATABASE_NOT_IMPLEMENTED_CODE = "IONIC_DATABASE_NOT_IMPLEMENTED";

export const DATABASE_NOT_IMPLEMENTED_MESSAGE =
  "Database module is not implemented yet. Coming in future versions.";

/**
 * Throw the standard Phase 8 placeholder error.
 * TODO(Phase 8): remove once real adapters ship.
 */
export function databaseNotImplemented(feature?: string): never {
  const detail = feature ? ` (${feature})` : "";
  throw new IonicError(
    DATABASE_NOT_IMPLEMENTED_CODE,
    `${DATABASE_NOT_IMPLEMENTED_MESSAGE}${detail}`,
  );
}
