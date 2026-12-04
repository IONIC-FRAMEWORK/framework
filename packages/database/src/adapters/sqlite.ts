/**
 * SQLite adapter on Node's built-in `node:sqlite` (Node >= 22.13; experimental in Node 22, no extra dependency).
 * `url`: a file path, `file:path`, or `:memory:` (default).
 */

import { IonicError } from "@ionicfw/shared";
import type { DatabaseAdapter } from "../adapter.js";
import type { DatabaseConfig } from "../types.js";

interface Stmt {
  all(...p: unknown[]): unknown[];
  run(...p: unknown[]): { changes: number | bigint; lastInsertRowid: number | bigint };
}
interface Db {
  prepare(sql: string): Stmt;
  exec(sql: string): void;
  close(): void;
}

export function createSqliteAdapter(): DatabaseAdapter {
  let db: Db | null = null;

  const need = (): Db => {
    if (!db)
      throw new IonicError(
        "IONIC_DATABASE_NOT_CONNECTED",
        "SQLite adapter is not connected. Call connect() first.",
      );
    return db;
  };

  return {
    name: "sqlite",
    async connect(config: DatabaseConfig): Promise<void> {
      if (db) return;
      let mod: { DatabaseSync: new (path: string) => Db };
      try {
        mod = (await import("node:sqlite")) as unknown as typeof mod;
      } catch (cause) {
        throw new IonicError(
          "IONIC_DATABASE_DRIVER",
          "node:sqlite is unavailable; use Node.js >= 22.13.",
          { cause },
        );
      }
      const url = (config.url ?? ":memory:").replace(/^sqlite:/, "").replace(/^file:/, "");
      db = new mod.DatabaseSync(url);
    },
    async disconnect(): Promise<void> {
      db?.close();
      db = null;
    },
    async execute(statement: string, params: readonly unknown[] = []): Promise<unknown> {
      const stmt = need().prepare(statement);
      if (/^\s*(select|pragma|with)\b/i.test(statement)) return stmt.all(...params);
      const r = stmt.run(...params);
      return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
    },
  };
}

/** Shared default instance (prefer `createSqliteAdapter()` for isolated connections). */
export const sqliteAdapter: DatabaseAdapter = createSqliteAdapter();
