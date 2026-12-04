/**
 * @ionicfw/database — ORM facade + adapter contracts (Phase 8 scaffold).
 *
 * No real database engine yet. All operations throw IonicError until Phase 8.
 */

export type {
  DatabaseProvider,
  FindOptions,
  ModelDelegate,
  TransactionClient,
  DatabaseClient,
  DatabaseClientBase,
  ModelMap,
  PoolOptions,
  DatabaseOptions,
  DatabaseConfig,
} from "./types.js";

export type { DatabaseAdapter } from "./adapter.js";

export { resolveDatabaseConfig, isDatabaseProvider, DATABASE_PROVIDERS } from "./config.js";

export {
  databaseNotImplemented,
  DATABASE_NOT_IMPLEMENTED_CODE,
  DATABASE_NOT_IMPLEMENTED_MESSAGE,
} from "./errors.js";

export { createDatabase, db } from "./client.js";

export {
  createAdapter,
  getAdapter,
  registerAdapter,
  postgresAdapter,
  mysqlAdapter,
  sqliteAdapter,
  mongodbAdapter,
} from "./adapters/index.js";
