/**
 * PostgreSQL adapter placeholder.
 * TODO(Phase 8): wire `pg` / connection pool — do not add driver deps until then.
 */

import type { DatabaseAdapter } from "../adapter.js";
import { databaseNotImplemented } from "../errors.js";
import type { DatabaseConfig } from "../types.js";

export const postgresAdapter: DatabaseAdapter = {
  name: "postgres",
  async connect(_config: DatabaseConfig): Promise<void> {
    // TODO(Phase 8): open Postgres pool from config.url
    databaseNotImplemented("adapters.postgres.connect");
  },
  async disconnect(): Promise<void> {
    // TODO(Phase 8): drain and close pool
    databaseNotImplemented("adapters.postgres.disconnect");
  },
  async execute(_statement: string, _params?: readonly unknown[]): Promise<unknown> {
    // TODO(Phase 8): parameterized query via pg
    databaseNotImplemented("adapters.postgres.execute");
  },
};
