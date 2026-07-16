/**
 * Adapter registry — placeholders until Phase 8.
 */

import type { DatabaseAdapter } from "../adapter.js";
import { databaseNotImplemented } from "../errors.js";
import type { DatabaseProvider } from "../types.js";
import { mongodbAdapter } from "./mongodb.js";
import { mysqlAdapter } from "./mysql.js";
import { postgresAdapter } from "./postgres.js";
import { sqliteAdapter } from "./sqlite.js";

const builtins: Record<DatabaseProvider, DatabaseAdapter> = {
  postgres: postgresAdapter,
  mysql: mysqlAdapter,
  sqlite: sqliteAdapter,
  mongodb: mongodbAdapter,
};

const custom = new Map<string, DatabaseAdapter>();

/**
 * Register a custom adapter for a future provider name.
 * TODO(Phase 8): honor custom adapters in createDatabase.
 */
export function registerAdapter(adapter: DatabaseAdapter): void {
  // TODO(Phase 8): validate and store without throwing
  void adapter;
  databaseNotImplemented("adapters.registerAdapter");
}

/**
 * Resolve a built-in stub adapter by provider.
 * Methods still throw until Phase 8.
 */
export function getAdapter(provider: DatabaseProvider): DatabaseAdapter {
  const customHit = custom.get(provider);
  if (customHit) return customHit;
  return builtins[provider];
}

/**
 * Create / look up an adapter for the given provider.
 * TODO(Phase 8): return a live connected adapter.
 */
export function createAdapter(provider: DatabaseProvider): DatabaseAdapter {
  // Returning the stub is intentional — call sites that connect() will throw.
  return getAdapter(provider);
}

export {
  postgresAdapter,
  mysqlAdapter,
  sqliteAdapter,
  mongodbAdapter,
};
