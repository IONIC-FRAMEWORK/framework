/**
 * MongoDB adapter placeholder.
 * TODO(Phase 8): wire official MongoDB driver — do not add driver deps until then.
 */

import type { DatabaseAdapter } from "../adapter.js";
import { databaseNotImplemented } from "../errors.js";
import type { DatabaseConfig } from "../types.js";

export const mongodbAdapter: DatabaseAdapter = {
  name: "mongodb",
  async connect(_config: DatabaseConfig): Promise<void> {
    // TODO(Phase 8): MongoClient.connect(config.url)
    databaseNotImplemented("adapters.mongodb.connect");
  },
  async disconnect(): Promise<void> {
    // TODO(Phase 8): client.close()
    databaseNotImplemented("adapters.mongodb.disconnect");
  },
  async execute(_statement: string, _params?: readonly unknown[]): Promise<unknown> {
    // TODO(Phase 8): map ORM ops to collection commands (statement is a stand-in)
    databaseNotImplemented("adapters.mongodb.execute");
  },
};
