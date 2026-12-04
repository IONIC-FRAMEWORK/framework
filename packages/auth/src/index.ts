/**
 * @ionicfw/auth — modular authentication (Phase 9 scaffold).
 *
 * No real OAuth SDKs, crypto, or database wiring yet.
 * Mutating paths throw IonicError until Phase 9 implementation.
 */

export type {
  AuthProviderName,
  AuthStrategy,
  AuthUser,
  Session,
  LoginCredentials,
  LoginResult,
  AuthOptions,
  AuthConfig,
  AuthHandle,
  AuthClient,
} from "./types.js";

export type { AuthProvider } from "./providers/types.js";
export type { SessionStore } from "./session/store.js";
export type { SessionManager } from "./session/manager.js";
export type { JwtPayload, TokenPair } from "./jwt/types.js";
export type { JwtIssuer } from "./jwt/issuer.js";
export type { UserStore, CredentialStore } from "./storage.js";

export {
  AUTH_NOT_IMPLEMENTED_CODE,
  AUTH_NOT_IMPLEMENTED_MESSAGE,
  authNotImplemented,
} from "./errors.js";

export { resolveAuthConfig, AUTH_PROVIDERS, AUTH_STRATEGIES } from "./config.js";

export { hasRole, hasPermission, hasAnyRole, hasAllPermissions } from "./rbac.js";

export { createMemoryUserStore, createMemoryCredentialStore } from "./storage.js";

export { createMemorySessionStore } from "./session/store.js";

export { createSessionManager } from "./session/manager.js";

export { createJwtIssuer, createJwtIssuerStub } from "./jwt/issuer.js";
export type { JwtIssuerOptions } from "./jwt/issuer.js";
export { hashPassword, verifyPassword } from "./password.js";

export {
  registerProvider,
  getProvider,
  emailProvider,
  googleProvider,
  githubProvider,
  discordProvider,
} from "./providers/index.js";

export { createOAuthProvider } from "./providers/oauth.js";

export { createAuth, auth } from "./engine.js";

export { createAuthMiddleware, requireAuth } from "./middleware.js";
