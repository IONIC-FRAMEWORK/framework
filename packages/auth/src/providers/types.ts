/**
 * Auth provider contract — email + OAuth strategies.
 */

import type { AuthProviderName, AuthUser } from "../types.js";

export interface AuthProvider {
  readonly name: AuthProviderName;
  authenticate(input: unknown): Promise<AuthUser>;
  /** OAuth — build authorize redirect. TODO(Phase 9): real OAuth clients. */
  getAuthorizationUrl?(state: string): Promise<string>;
  /** OAuth — exchange callback params. */
  handleCallback?(params: Record<string, string>): Promise<AuthUser>;
}
