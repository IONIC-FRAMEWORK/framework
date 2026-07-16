/**
 * AI-specific error helpers.
 */

import { IonicError } from "@ionicfw/shared";

export const AI_NOT_IMPLEMENTED_CODE = "IONIC_AI_NOT_IMPLEMENTED";

export const AI_NOT_IMPLEMENTED_MESSAGE =
  "AI module is not implemented yet. Coming in future versions.";

/**
 * Throw the standard Phase 11 placeholder error.
 * TODO(Phase 11): remove once real providers ship.
 */
export function aiNotImplemented(feature?: string): never {
  const detail = feature ? ` (${feature})` : "";
  throw new IonicError(
    AI_NOT_IMPLEMENTED_CODE,
    `${AI_NOT_IMPLEMENTED_MESSAGE}${detail}`,
  );
}
