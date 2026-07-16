/**
 * @ionicfw/database — built-in ORM facade (Phase 8)
 */

import { notImplemented } from "@ionicfw/shared";

export interface FindOptions {
  readonly where?: Record<string, unknown>;
  readonly take?: number;
  readonly skip?: number;
  readonly orderBy?: Record<string, "asc" | "desc">;
}

export interface ModelDelegate<T = Record<string, unknown>> {
  find(options?: FindOptions): Promise<T[]>;
  findOne(options?: FindOptions): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(where: Record<string, unknown>, data: Partial<T>): Promise<T>;
  delete(where: Record<string, unknown>): Promise<void>;
}

export type DatabaseClient = {
  readonly [model: string]: ModelDelegate;
};

export interface DatabaseOptions {
  readonly url?: string;
  readonly provider?: "sqlite" | "postgres" | "mysql";
}

/**
 * Create a typed database client (e.g. `db.user.find()`).
 * @throws Phase 8 — not implemented yet
 */
export function createDatabase(_options?: DatabaseOptions): DatabaseClient {
  notImplemented("database.createDatabase", "Phase 8");
}
