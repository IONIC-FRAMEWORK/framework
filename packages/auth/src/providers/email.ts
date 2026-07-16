/**
 * Email / password provider stub.
 * TODO(Phase 9): credential verify + rate limiting; no user enumeration.
 */

import { authNotImplemented } from "../errors.js";
import type { AuthUser, LoginCredentials } from "../types.js";
import type { AuthProvider } from "./types.js";

export const emailProvider: AuthProvider = {
  name: "email",
  async authenticate(input: unknown): Promise<AuthUser> {
    void (input as LoginCredentials);
    // TODO(Phase 9): CredentialStore.verify + UserStore.findByEmail
    authNotImplemented("providers.email.authenticate");
  },
};
