/**
 * MySQL adapter placeholder.
 * TODO(Phase 8): wire `mysql2` — do not add driver deps until then.
 */

import type { DatabaseAdapter } from "../adapter.js";
import { databaseNotImplemented } from "../errors.js";
import type { DatabaseConfig } from "../types.js";

export const mysqlAdapter: DatabaseAdapter = {
  name: "mysql",
  async connect(_config: DatabaseConfig): Promise<void> {
    // TODO(Phase 8): open MySQL pool from config.url
    databaseNotImplemented("adapters.mysql.connect");
  },
  async disconnect(): Promise<void> {
    // TODO(Phase 8): drain and close pool
    databaseNotImplemented("adapters.mysql.disconnect");
  },
  async execute(_statement: string, _params?: readonly unknown[]): Promise<unknown> {
    // TODO(Phase 8): parameterized query via mysql2
    databaseNotImplemented("adapters.mysql.execute");
  },
};
