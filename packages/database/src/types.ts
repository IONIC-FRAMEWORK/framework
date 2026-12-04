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

/** Map of model (table) name → row type, e.g. `{ note: Note; user: User }`. */
export type ModelMap = Record<string, object>;

type Delegates<M extends ModelMap> = {
  readonly [K in keyof M]: ModelDelegate<M[K] & Record<string, unknown>>;
};

/** Models available inside `$transaction` (no nested `$` helpers). */
export type TransactionClient<M extends ModelMap = Record<string, Record<string, unknown>>> =
  Delegates<M>;

export interface DatabaseClientBase<M extends ModelMap = Record<string, Record<string, unknown>>> {
  /** Run `fn` in BEGIN/COMMIT; ROLLBACK if it throws. Other queries wait until it finishes. */
  $transaction<T>(fn: (tx: TransactionClient<M>) => Promise<T>): Promise<T>;
  /** Parameterized raw SQL. Never concatenate user input into `sql`. */
  $execute(sql: string, params?: readonly unknown[]): Promise<unknown>;
  $disconnect(): Promise<void>;
}

/**
 * Database client. Pass a model map for precise types:
 * `createDatabase<{ note: Note }>(...)` → `db.note.find()` returns `Note[]`.
 */
export type DatabaseClient<M extends ModelMap = Record<string, Record<string, unknown>>> =
  DatabaseClientBase<M> & Delegates<M>;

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
