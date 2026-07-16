/**
 * SQLite adapter placeholder.
 * TODO(Phase 8): wire `better-sqlite3` or `libsql` — do not add driver deps until then.
 */

import type { DatabaseAdapter } from "../adapter.js";
import { databaseNotImplemented } from "../errors.js";
import type { DatabaseConfig } from "../types.js";

export const sqliteAdapter: DatabaseAdapter = {
  name: "sqlite",
  async connect(_config: DatabaseConfig): Promise<void> {
    // TODO(Phase 8): open SQLite file / memory from config.url
    databaseNotImplemented("adapters.sqlite.connect");
  },
  async disconnect(): Promise<void> {
    // TODO(Phase 8): close handle
    databaseNotImplemented("adapters.sqlite.disconnect");
  },
  async execute(_statement: string, _params?: readonly unknown[]): Promise<unknown> {
    // TODO(Phase 8): parameterized statement
    databaseNotImplemented("adapters.sqlite.execute");
  },
};
