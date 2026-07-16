/**
 * Temporary user / credential storage — no database integration yet.
 * TODO(Phase 9): back with @ionicfw/database adapters.
 */

import { authNotImplemented } from "./errors.js";
import type { AuthUser } from "./types.js";

export interface UserStore {
  findById(id: string): Promise<AuthUser | null>;
  findByEmail(email: string): Promise<AuthUser | null>;
  create(user: Omit<AuthUser, "id"> & { id?: string }): Promise<AuthUser>;
}

export interface CredentialStore {
  /**
   * Verify password against stored hash.
   * TODO(Phase 9): argon2id / bcrypt — no crypto deps in scaffold.
   */
  verify(email: string, password: string): Promise<boolean>;
  setPassword(userId: string, password: string): Promise<void>;
}

/**
 * Memory-shaped stubs that throw so apps cannot pretend data persists.
 */
export function createMemoryUserStore(): UserStore {
  return {
    async findById(_id: string) {
      // TODO(Phase 9): Map lookup or database
      authNotImplemented("storage.UserStore.findById");
    },
    async findByEmail(_email: string) {
      authNotImplemented("storage.UserStore.findByEmail");
    },
    async create(_user) {
      authNotImplemented("storage.UserStore.create");
    },
  };
}

export function createMemoryCredentialStore(): CredentialStore {
  return {
    async verify(_email: string, _password: string) {
      authNotImplemented("storage.CredentialStore.verify");
    },
    async setPassword(_userId: string, _password: string) {
      authNotImplemented("storage.CredentialStore.setPassword");
    },
  };
}
