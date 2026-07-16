/**
 * Session store contract + memory stub.
 */

import { authNotImplemented } from "../errors.js";
import type { Session } from "../types.js";

export interface SessionStore {
  get(sessionId: string): Promise<Session | null>;
  set(session: Session): Promise<void>;
  delete(sessionId: string): Promise<void>;
  touch(sessionId: string, expiresAt: Date): Promise<void>;
}

/**
 * Temporary memory store facade — methods throw until Phase 9.
 * TODO(Phase 9): real in-memory Map for tests + Redis/DB adapters.
 */
export function createMemorySessionStore(): SessionStore {
  return {
    async get(_sessionId: string) {
      authNotImplemented("session.SessionStore.get");
    },
    async set(_session: Session) {
      authNotImplemented("session.SessionStore.set");
    },
    async delete(_sessionId: string) {
      authNotImplemented("session.SessionStore.delete");
    },
    async touch(_sessionId: string, _expiresAt: Date) {
      authNotImplemented("session.SessionStore.touch");
    },
  };
}
