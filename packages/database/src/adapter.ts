/**
 * DatabaseAdapter contract — swappable backends (Postgres, MySQL, SQLite, MongoDB).
 *
 * TODO(Phase 8): implement real connect / execute / disconnect per adapter.
 */

import type { DatabaseConfig, DatabaseProvider } from "./types.js";

export interface DatabaseAdapter {
  readonly name: DatabaseProvider;
  connect(config: DatabaseConfig): Promise<void>;
  disconnect(): Promise<void>;
  /**
   * Low-level parameterized escape hatch.
   * Public ORM API must never string-build SQL — see security.md.
   */
  execute(statement: string, params?: readonly unknown[]): Promise<unknown>;
}
