/**
 * Auth public types — Phase 9 scaffold (no real providers yet).
 */

export type AuthProviderName = "google" | "github" | "discord" | "email";

export type AuthStrategy = "jwt" | "session";

export interface AuthUser {
  readonly id: string;
  readonly email?: string;
  readonly name?: string;
  readonly roles: readonly string[];
  readonly permissions: readonly string[];
  readonly image?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface Session {
  readonly id: string;
  readonly userId: string;
  readonly expiresAt: Date;
  readonly token?: string;
  readonly createdAt?: Date;
}

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
}

export interface LoginResult {
  readonly user: AuthUser;
  readonly session: Session;
  readonly accessToken?: string;
  readonly refreshToken?: string;
}

export interface AuthOptions {
  readonly providers?: readonly AuthProviderName[];
  readonly strategy?: AuthStrategy;
  readonly secret?: string;
  /** Cookie name for session strategy (default: ionic_session) */
  readonly sessionCookie?: string;
  /** JWT access token TTL hint in seconds (config only until Phase 9 engine) */
  readonly jwtTtlSeconds?: number;
  readonly redirectAllowlist?: readonly string[];
}

/** Alias used by config + engine */
export type AuthConfig = AuthOptions;

/**
 * Compatibility handle from Phase 1 stub.
 */
export interface AuthHandle {
  signIn(provider: AuthProviderName, payload?: unknown): Promise<Session>;
  signOut(sessionId: string): Promise<void>;
  getUser(sessionId: string): Promise<AuthUser | null>;
  hasRole(user: AuthUser, role: string): boolean;
  hasPermission(user: AuthUser, permission: string): boolean;
}

/**
 * Modern client surface — `auth.login()`, `auth.user()`, etc.
 * Use exported `hasRole(user, role)` helpers for arbitrary-user checks.
 */
export interface AuthClient {
  login(
    input:
      | LoginCredentials
      | { provider: AuthProviderName; payload?: unknown },
  ): Promise<LoginResult>;
  logout(): Promise<void>;
  /** Current user if loaded; otherwise null (safe read until engine lands). */
  user(): AuthUser | null;
  session(): Session | null;
  /** Role check against the current user (false if logged out). */
  hasRole(role: string): boolean;
  /** Permission check against the current user (false if logged out). */
  hasPermission(permission: string): boolean;
  /** @deprecated Prefer login — Phase 1 compatibility */
  signIn(provider: AuthProviderName, payload?: unknown): Promise<Session>;
  /** @deprecated Prefer logout — Phase 1 compatibility */
  signOut(sessionId: string): Promise<void>;
  getUser(sessionId: string): Promise<AuthUser | null>;
}
