/**
 * Core auth engine — createAuth() / default auth singleton.
 */

import { resolveAuthConfig } from "./config.js";
import { authNotImplemented } from "./errors.js";
import { createJwtIssuerStub } from "./jwt/issuer.js";
import { getProvider } from "./providers/index.js";
import {
  hasPermission as rbacHasPermission,
  hasRole as rbacHasRole,
} from "./rbac.js";
import { createSessionManager } from "./session/manager.js";
import {
  createMemoryCredentialStore,
  createMemoryUserStore,
} from "./storage.js";
import type {
  AuthClient,
  AuthOptions,
  AuthProviderName,
  AuthUser,
  LoginCredentials,
  LoginResult,
  Session,
} from "./types.js";
function isLoginCredentials(
  input: LoginCredentials | { provider: AuthProviderName; payload?: unknown },
): input is LoginCredentials {
  return "email" in input && "password" in input;
}

/**
 * Create the auth subsystem.
 * Mutating IO throws until Phase 9; `user()` / `session()` return null.
 */
export function createAuth(options: AuthOptions = {}): AuthClient {
  const config = resolveAuthConfig(options);
  // Wire stubs so future implementation is one step away.
  void createMemoryUserStore();
  void createMemoryCredentialStore();
  void createSessionManager();
  void createJwtIssuerStub(config.secret);

  let currentUser: AuthUser | null = null;
  let currentSession: Session | null = null;

  const client: AuthClient = {
    async login(input) {
      // TODO(Phase 9): provider.authenticate → session or JWT
      if (isLoginCredentials(input)) {
        void getProvider("email");
        authNotImplemented("auth.login.email");
      }
      void getProvider(input.provider);
      authNotImplemented(`auth.login.${input.provider}`);
    },

    async logout() {
      // TODO(Phase 9): destroy session / revoke refresh
      currentUser = null;
      currentSession = null;
      authNotImplemented("auth.logout");
    },

    user() {
      return currentUser;
    },

    session() {
      return currentSession;
    },

    hasRole(role: string): boolean {
      return rbacHasRole(currentUser, role);
    },

    hasPermission(permission: string): boolean {
      return rbacHasPermission(currentUser, permission);
    },

    async signIn(provider: AuthProviderName, payload?: unknown): Promise<Session> {
      const result = await this.login({ provider, payload });
      return result.session;
    },

    async signOut(sessionId: string): Promise<void> {
      void sessionId;
      await this.logout();
    },

    async getUser(sessionId: string): Promise<AuthUser | null> {
      void sessionId;
      // TODO(Phase 9): SessionManager.resolve
      authNotImplemented("auth.getUser");
    },
  };

  return client;
}

/**
 * Default singleton placeholder.
 * TODO(Phase 9): lazy-init from env / ionic.config.
 */
export const auth: AuthClient = createAuth();
