import { describe, expect, it } from "vitest";
import { IonicError } from "@ionicfw/shared";
import {
  DATABASE_NOT_IMPLEMENTED_CODE,
  createAdapter,
  createDatabase,
  db,
  postgresAdapter,
  registerAdapter,
  resolveDatabaseConfig,
} from "./index.js";

describe("resolveDatabaseConfig", () => {
  it("defaults to sqlite", () => {
    expect(resolveDatabaseConfig().provider).toBe("sqlite");
  });

  it("accepts mongodb", () => {
    expect(resolveDatabaseConfig({ provider: "mongodb" }).provider).toBe(
      "mongodb",
    );
  });
});

describe("createDatabase / db", () => {
  it("throws on model find", async () => {
    const client = createDatabase({ provider: "postgres" });
    await expect(client.user.find()).rejects.toMatchObject({
      code: DATABASE_NOT_IMPLEMENTED_CODE,
    });
  });

  it("throws on create", async () => {
    await expect(db.user.create({ name: "Luka" })).rejects.toMatchObject({
      code: DATABASE_NOT_IMPLEMENTED_CODE,
    });
  });

  it("throws on $transaction", async () => {
    await expect(db.$transaction(async () => null)).rejects.toMatchObject({
      code: DATABASE_NOT_IMPLEMENTED_CODE,
    });
  });
});

describe("adapters", () => {
  it("createAdapter returns named stub", () => {
    expect(createAdapter("mysql").name).toBe("mysql");
  });

  it("adapter connect throws", async () => {
    await expect(postgresAdapter.connect({})).rejects.toMatchObject({
      code: DATABASE_NOT_IMPLEMENTED_CODE,
    });
  });

  it("registerAdapter throws", () => {
    expect(() => registerAdapter(postgresAdapter)).toThrow(IonicError);
    try {
      registerAdapter(postgresAdapter);
    } catch (e) {
      expect((e as IonicError).code).toBe(DATABASE_NOT_IMPLEMENTED_CODE);
    }
  });
});
