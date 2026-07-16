/**
 * Provider registry — stubs until Phase 9.
 */

import { authNotImplemented } from "../errors.js";
import type { AuthProviderName } from "../types.js";
import { emailProvider } from "./email.js";
import {
  discordProvider,
  githubProvider,
  googleProvider,
} from "./oauth.js";
import type { AuthProvider } from "./types.js";

const builtins: Record<AuthProviderName, AuthProvider> = {
  email: emailProvider,
  google: googleProvider,
  github: githubProvider,
  discord: discordProvider,
};

const custom = new Map<string, AuthProvider>();

/**
 * Register a custom provider.
 * TODO(Phase 9): honor in createAuth without throwing.
 */
export function registerProvider(provider: AuthProvider): void {
  void provider;
  authNotImplemented("providers.registerProvider");
}

export function getProvider(name: AuthProviderName): AuthProvider {
  return custom.get(name) ?? builtins[name];
}

export {
  emailProvider,
  googleProvider,
  githubProvider,
  discordProvider,
};

export type { AuthProvider } from "./types.js";
