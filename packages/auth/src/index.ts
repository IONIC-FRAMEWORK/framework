/**
 * @ionicfw/auth — authentication (Phase 9)
 */

import { notImplemented } from "@ionicfw/shared";

export type AuthProviderName = "google" | "github" | "discord" | "email";

export interface AuthUser {
  readonly id: string;
  readonly email?: string;
  readonly name?: string;
  readonly roles: readonly string[];
  readonly permissions: readonly string[];
}

export interface Session {
  readonly id: string;
  readonly userId: string;
  readonly expiresAt: Date;
}

export interface AuthOptions {
  readonly providers?: readonly AuthProviderName[];
  readonly strategy?: "jwt" | "session";
  readonly secret?: string;
}

export interface AuthHandle {
  signIn(provider: AuthProviderName, payload?: unknown): Promise<Session>;
  signOut(sessionId: string): Promise<void>;
  getUser(sessionId: string): Promise<AuthUser | null>;
  hasRole(user: AuthUser, role: string): boolean;
  hasPermission(user: AuthUser, permission: string): boolean;
}

/**
 * Create the auth subsystem.
 * @throws Phase 9 — not implemented yet
 */
export function createAuth(_options?: AuthOptions): AuthHandle {
  notImplemented("auth.createAuth", "Phase 9");
}
