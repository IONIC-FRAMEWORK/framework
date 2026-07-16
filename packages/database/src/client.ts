/**
 * ORM facade client — Proxy placeholders that throw until Phase 8.
 */

import { databaseNotImplemented } from "./errors.js";
import { resolveDatabaseConfig } from "./config.js";
import { createAdapter } from "./adapters/index.js";
import type {
  DatabaseClient,
  DatabaseOptions,
  FindOptions,
  ModelDelegate,
  TransactionClient,
} from "./types.js";

function createModelDelegate(model: string): ModelDelegate {
  return {
    async find(_options?: FindOptions) {
      // TODO(Phase 8): SELECT via adapter
      databaseNotImplemented(`db.${model}.find`);
    },
    async findOne(_options?: FindOptions) {
      // TODO(Phase 8): SELECT … LIMIT 1 via adapter
      databaseNotImplemented(`db.${model}.findOne`);
    },
    async create(_data: Partial<Record<string, unknown>>) {
      // TODO(Phase 8): INSERT via adapter
      databaseNotImplemented(`db.${model}.create`);
    },
    async update(
      _where: Record<string, unknown>,
      _data: Partial<Record<string, unknown>>,
    ) {
      // TODO(Phase 8): UPDATE via adapter
      databaseNotImplemented(`db.${model}.update`);
    },
    async delete(_where: Record<string, unknown>) {
      // TODO(Phase 8): DELETE via adapter
      databaseNotImplemented(`db.${model}.delete`);
    },
    async count(_options?: FindOptions) {
      // TODO(Phase 8): COUNT(*) via adapter
      databaseNotImplemented(`db.${model}.count`);
    },
  };
}

/**
 * Create a typed database client (e.g. `db.user.find()`).
 * Returns a Proxy — every model operation throws until Phase 8.
 */
export function createDatabase(options: DatabaseOptions = {}): DatabaseClient {
  const config = resolveDatabaseConfig(options);
  // Resolve adapter so future wiring is one call away; methods still throw.
  void createAdapter(config.provider);

  const client = {
    async $transaction<T>(_fn: (tx: TransactionClient) => Promise<T>): Promise<T> {
      // TODO(Phase 8): BEGIN / COMMIT / ROLLBACK via adapter
      databaseNotImplemented("db.$transaction");
    },
  } as DatabaseClient;

  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === "$transaction") {
        return Reflect.get(target, prop, receiver);
      }
      if (typeof prop === "symbol") {
        return Reflect.get(target, prop, receiver);
      }
      // TODO(Phase 8): bind model to schema + adapter
      return createModelDelegate(String(prop));
    },
  });
}

/**
 * Default singleton placeholder — same behavior as `createDatabase()`.
 * TODO(Phase 8): lazy-init from env / ionic.config.
 */
export const db: DatabaseClient = createDatabase();
