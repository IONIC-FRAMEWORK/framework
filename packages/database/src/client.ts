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
  ModelMap,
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

/** Minimal FIFO async mutex. */
function createLock() {
  let tail: Promise<void> = Promise.resolve();
  return async function withLock<T>(fn: () => Promise<T>): Promise<T> {
    let release!: () => void;
    const prev = tail;
    tail = new Promise<void>((r) => (release = r));
    await prev;
    try {
      return await fn();
    } finally {
      release();
    }
  };
}

function resolveAdapter(config: DatabaseConfig, adapter?: DatabaseAdapter): DatabaseAdapter {
  if (adapter) return adapter;
  return config.provider === "sqlite"
    ? createSqliteAdapter()
    : createAdapter(config.provider ?? "postgres");
}

/** Create a database client. Connects lazily on first use. */
export function createDatabase<M extends ModelMap = Record<string, Record<string, unknown>>>(
  options: DatabaseOptions & { adapter?: DatabaseAdapter } = {},
): DatabaseClient<M> {
  const { adapter: injected, ...rest } = options;
  const config = resolveDatabaseConfig(rest);
  const adapter = resolveAdapter(config, injected);
  let connecting: Promise<void> | null = null;
  // A failed connect is not cached, so the next call can retry.
  const ready = () =>
    (connecting ??= adapter.connect(config).catch((e: unknown) => {
      connecting = null;
      throw e;
    }));
  // One connection is shared, so a transaction must exclude every other query:
  // otherwise concurrent writes would silently join (and roll back with) it.
  const withLock = createLock();
  const run = (sql: string, params: unknown[]) =>
    withLock(async () => {
      await ready();
      return adapter.execute(sql, params);
    });

  async function transaction<T>(fn: (tx: TransactionClient<M>) => Promise<T>): Promise<T> {
    await ready();
    await adapter.execute("BEGIN", []);
    try {
      // tx bypasses the lock (we already hold it) and has no nested $transaction.
      const tx = new Proxy({} as TransactionClient<M>, {
        get: (_t, prop) =>
          typeof prop === "string" && !prop.startsWith("$")
            ? delegate(prop, (sql, p) => adapter.execute(sql, p))
            : undefined,
      });
      const out = await fn(tx);
      await adapter.execute("COMMIT", []);
      return out;
    } catch (e) {
      await adapter.execute("ROLLBACK", []).catch(() => undefined);
      throw e;
    }
  }

  const client = {
    $transaction<T>(fn: (tx: TransactionClient<M>) => Promise<T>): Promise<T> {
      return withLock(() => transaction(fn));
    },
    /** Raw parameterized SQL escape hatch. */
    async $execute(sql: string, params: readonly unknown[] = []): Promise<unknown> {
      return run(sql, [...params]);
    },
    $disconnect(): Promise<void> {
      return withLock(async () => {
        if (connecting) await adapter.disconnect();
        connecting = null;
      });
    },
  };

  return new Proxy(client as unknown as DatabaseClient<M>, {
    get(target, prop, receiver) {
      if (typeof prop === "symbol" || prop in target) return Reflect.get(target, prop, receiver);
      return delegate(String(prop), run);
    },
  });
}

/** Default client; uses config defaults (provider from `DATABASE_URL` is not auto-detected yet). */
export const db: DatabaseClient = createDatabase();
