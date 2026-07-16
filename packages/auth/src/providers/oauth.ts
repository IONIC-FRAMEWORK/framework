/**
 * OAuth provider stubs (Google, GitHub, Discord) — no SDKs.
 * TODO(Phase 9): OAuth2 code flow with state + redirect allowlist.
 */

import { authNotImplemented } from "../errors.js";
import type { AuthProviderName, AuthUser } from "../types.js";
import type { AuthProvider } from "./types.js";

function createOAuthStub(name: Exclude<AuthProviderName, "email">): AuthProvider {
  return {
    name,
    async authenticate(_input: unknown): Promise<AuthUser> {
      authNotImplemented(`providers.${name}.authenticate`);
    },
    async getAuthorizationUrl(_state: string): Promise<string> {
      // TODO(Phase 9): build authorize URL with client_id + redirect_uri
      authNotImplemented(`providers.${name}.getAuthorizationUrl`);
    },
    async handleCallback(_params: Record<string, string>): Promise<AuthUser> {
      // TODO(Phase 9): validate state, exchange code, map profile → AuthUser
      authNotImplemented(`providers.${name}.handleCallback`);
    },
  };
}

export const googleProvider = createOAuthStub("google");
export const githubProvider = createOAuthStub("github");
export const discordProvider = createOAuthStub("discord");

export function createOAuthProvider(
  name: Exclude<AuthProviderName, "email">,
): AuthProvider {
  return createOAuthStub(name);
}
