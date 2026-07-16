/**
 * Session manager facade.
 * TODO(Phase 9): cookie issuance, rotation, fixation protection.
 */

import { authNotImplemented } from "../errors.js";
import type { AuthUser, Session } from "../types.js";
import {
  createMemorySessionStore,
  type SessionStore,
} from "./store.js";

export interface SessionManager {
  readonly store: SessionStore;
  create(user: AuthUser, ttlMs?: number): Promise<Session>;
  destroy(sessionId: string): Promise<void>;
  resolve(sessionId: string): Promise<AuthUser | null>;
}

export function createSessionManager(store?: SessionStore): SessionManager {
  const sessionStore = store ?? createMemorySessionStore();
  return {
    store: sessionStore,
    async create(_user: AuthUser, _ttlMs?: number) {
      // TODO(Phase 9): generate opaque id, persist, set httpOnly cookie
      authNotImplemented("session.SessionManager.create");
    },
    async destroy(_sessionId: string) {
      authNotImplemented("session.SessionManager.destroy");
    },
    async resolve(_sessionId: string) {
      authNotImplemented("session.SessionManager.resolve");
    },
  };
}
