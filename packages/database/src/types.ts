/**
 * Database public types — Phase 8 scaffold (no engine yet).
 */

export type DatabaseProvider = "postgres" | "mysql" | "sqlite" | "mongodb";

export interface FindOptions {
  readonly where?: Record<string, unknown>;
  readonly take?: number;
  readonly skip?: number;
  readonly orderBy?: Record<string, "asc" | "desc">;
}

/**
 * Per-model delegate — `db.user.find()`, `db.user.create(...)`, etc.
 */
export interface ModelDelegate<T = Record<string, unknown>> {
  find(options?: FindOptions): Promise<T[]>;
  findOne(options?: FindOptions): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(where: Record<string, unknown>, data: Partial<T>): Promise<T>;
  delete(where: Record<string, unknown>): Promise<void>;
  /** TODO(Phase 8): implement count aggregation */
  count(options?: FindOptions): Promise<number>;
}

export interface TransactionClient {
  readonly [model: string]: ModelDelegate;
}

/**
 * Typed database client surface.
 * Index signature allows `db.user`, `db.post`, … until schema codegen lands.
 * `$transaction` is included in the union so it coexists with the index.
 */
export type DatabaseClient = {
  /**
   * TODO(Phase 8): run work inside a single transaction.
   */
  $transaction<T>(fn: (tx: TransactionClient) => Promise<T>): Promise<T>;
  readonly [model: string]:
    | ModelDelegate
    | (<T>(fn: (tx: TransactionClient) => Promise<T>) => Promise<T>);
};

export interface PoolOptions {
  readonly min?: number;
  readonly max?: number;
}

export interface DatabaseOptions {
  readonly url?: string;
  readonly provider?: DatabaseProvider;
  readonly pool?: PoolOptions;
  readonly schema?: string;
}

/** Alias used by config + adapters */
export type DatabaseConfig = DatabaseOptions;
