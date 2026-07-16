/**
 * Database configuration — shape validation only (no connection).
 */

import type { DatabaseConfig, DatabaseProvider } from "./types.js";

const PROVIDERS: readonly DatabaseProvider[] = [
  "postgres",
  "mysql",
  "sqlite",
  "mongodb",
];

export function isDatabaseProvider(value: unknown): value is DatabaseProvider {
  return (
    typeof value === "string" &&
    (PROVIDERS as readonly string[]).includes(value)
  );
}

/**
 * Resolve config defaults without opening a connection.
 * TODO(Phase 8): load from ionic.config / env (DATABASE_URL).
 */
export function resolveDatabaseConfig(
  input: DatabaseConfig = {},
): Required<
  Pick<DatabaseConfig, "provider">
> &
  DatabaseConfig {
  const provider = input.provider ?? "sqlite";
  if (!isDatabaseProvider(provider)) {
    throw new TypeError(
      `@ionicfw/database: unknown provider "${String(provider)}". Expected: ${PROVIDERS.join(", ")}`,
    );
  }

  return {
    provider,
    ...(input.url !== undefined ? { url: input.url } : {}),
    ...(input.pool !== undefined ? { pool: input.pool } : {}),
    ...(input.schema !== undefined ? { schema: input.schema } : {}),
  };
}

export { PROVIDERS as DATABASE_PROVIDERS };
