/**
 * ORM facade. Backed by a real adapter when one is implemented (SQLite today);
 * other providers still throw `IONIC_DATABASE_NOT_IMPLEMENTED`.
 *
 * All values are bound as parameters. Model and column names are validated as
 * plain identifiers and quoted — never interpolated unchecked.
 */

import { IonicError } from "@ionicfw/shared";
import type { DatabaseAdapter } from "./adapter.js";
import { createSqliteAdapter } from "./adapters/sqlite.js";
import { createAdapter } from "./adapters/index.js";
import { resolveDatabaseConfig } from "./config.js";
import type {
  DatabaseClient,
  DatabaseConfig,
  DatabaseOptions,
  FindOptions,
  ModelDelegate,
  TransactionClient,
} from "./types.js";

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

function ident(name: string): string {
  if (!IDENT.test(name))
    throw new IonicError("IONIC_DATABASE_IDENT", `Invalid identifier: ${JSON.stringify(name)}`);
  return `"${name}"`;
}

function whereClause(where: Record<string, unknown> | undefined): {
  sql: string;
  params: unknown[];
} {
  const entries = Object.entries(where ?? {});
  if (entries.length === 0) return { sql: "", params: [] };
  return {
    sql:
      " WHERE " +
      entries
        .map(([k, v]) => (v === null ? `${ident(k)} IS NULL` : `${ident(k)} = ?`))
        .join(" AND "),
    params: entries.filter(([, v]) => v !== null).map(([, v]) => v),
  };
}

function selectSql(table: string, o: FindOptions = {}): { sql: string; params: unknown[] } {
  const w = whereClause(o.where);
  const order = Object.entries(o.orderBy ?? {});
  let sql = `SELECT * FROM ${ident(table)}${w.sql}`;
  if (order.length)
    sql +=
      " ORDER BY " +
      order.map(([k, d]) => `${ident(k)} ${d === "desc" ? "DESC" : "ASC"}`).join(", ");
  const params = [...w.params];
  if (o.take !== undefined || o.skip !== undefined) {
    sql += " LIMIT ? OFFSET ?";
    params.push(o.take ?? -1, o.skip ?? 0);
  }
  return { sql, params };
}

function delegate(
  model: string,
  run: (sql: string, params: unknown[]) => Promise<unknown>,
): ModelDelegate {
  const rows = async (sql: string, params: unknown[]) =>
    (await run(sql, params)) as Record<string, unknown>[];
  return {
    async find(options) {
      const q = selectSql(model, options);
      return rows(q.sql, q.params);
    },
    async findOne(options) {
      const q = selectSql(model, { ...options, take: 1 });
      return (await rows(q.sql, q.params))[0] ?? null;
    },
    async create(data) {
      const keys = Object.keys(data);
      const sql =
        keys.length === 0
          ? `INSERT INTO ${ident(model)} DEFAULT VALUES`
          : `INSERT INTO ${ident(model)} (${keys.map(ident).join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
      const r = (await run(sql, Object.values(data))) as { lastInsertRowid: number };
      const got = await rows(`SELECT * FROM ${ident(model)} WHERE rowid = ?`, [r.lastInsertRowid]);
      return (got[0] ?? data) as never;
    },
    async update(where, data) {
      const keys = Object.keys(data);
      if (keys.length === 0)
        throw new IonicError("IONIC_DATABASE_EMPTY_UPDATE", "update() needs at least one field.");
      if (Object.keys(where).length === 0)
        throw new IonicError("IONIC_DATABASE_UNSCOPED", "update() requires a where clause.");
      const w = whereClause(where);
      await run(
        `UPDATE ${ident(model)} SET ${keys.map((k) => `${ident(k)} = ?`).join(", ")}${w.sql}`,
        [...Object.values(data), ...w.params],
      );
      const q = selectSql(model, { where: { ...where, ...data }, take: 1 });
      return ((await rows(q.sql, q.params))[0] ?? data) as never;
    },
    async delete(where) {
      if (Object.keys(where).length === 0)
        throw new IonicError("IONIC_DATABASE_UNSCOPED", "delete() requires a where clause.");
      const w = whereClause(where);
      await run(`DELETE FROM ${ident(model)}${w.sql}`, w.params);
    },
    async count(options) {
      const w = whereClause(options?.where);
      const r = await rows(`SELECT COUNT(*) AS n FROM ${ident(model)}${w.sql}`, w.params);
      return Number(r[0]?.["n"] ?? 0);
    },
  };
}

function resolveAdapter(config: DatabaseConfig, adapter?: DatabaseAdapter): DatabaseAdapter {
  if (adapter) return adapter;
  return config.provider === "sqlite"
    ? createSqliteAdapter()
    : createAdapter(config.provider ?? "postgres");
}

/** Create a database client. Connects lazily on first use. */
export function createDatabase(
  options: DatabaseOptions & { adapter?: DatabaseAdapter } = {},
): DatabaseClient {
  const { adapter: injected, ...rest } = options;
  const config = resolveDatabaseConfig(rest);
  const adapter = resolveAdapter(config, injected);
  let connecting: Promise<void> | null = null;
  const ready = () => (connecting ??= adapter.connect(config));
  const run = async (sql: string, params: unknown[]) => {
    await ready();
    return adapter.execute(sql, params);
  };

  const client = {
    async $transaction<T>(fn: (tx: TransactionClient) => Promise<T>): Promise<T> {
      await ready();
      await adapter.execute("BEGIN", []);
      try {
        const tx = new Proxy({} as TransactionClient, {
          get: (_t, prop) =>
            typeof prop === "string" ? delegate(prop, (s, p) => adapter.execute(s, p)) : undefined,
        });
        const out = await fn(tx);
        await adapter.execute("COMMIT", []);
        return out;
      } catch (e) {
        await adapter.execute("ROLLBACK", []).catch(() => undefined);
        throw e;
      }
    },
    /** Raw parameterized SQL escape hatch. */
    async $execute(sql: string, params: unknown[] = []): Promise<unknown> {
      return run(sql, params);
    },
    async $disconnect(): Promise<void> {
      if (connecting) await adapter.disconnect();
      connecting = null;
    },
  };

  return new Proxy(client as unknown as DatabaseClient, {
    get(target, prop, receiver) {
      if (typeof prop === "symbol" || prop in target) return Reflect.get(target, prop, receiver);
      return delegate(String(prop), run);
    },
  });
}

/** Default client; uses config defaults (provider from `DATABASE_URL` is not auto-detected yet). */
export const db: DatabaseClient = createDatabase();
