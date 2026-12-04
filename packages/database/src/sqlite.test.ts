import { describe, expect, it } from "vitest";
import { DATABASE_NOT_IMPLEMENTED_CODE, createDatabase } from "./index.js";


describe("createDatabase (non-implemented providers)", () => {
  it("postgres model calls still report not implemented", async () => {
    const client = createDatabase({ provider: "postgres" });
    await expect(client.user.find()).rejects.toMatchObject({ code: DATABASE_NOT_IMPLEMENTED_CODE });
  });
});

describe("createDatabase (sqlite, real)", () => {
  const setup = async () => {
    const client = createDatabase({ provider: "sqlite", url: ":memory:" });
    await client.$execute(
      "CREATE TABLE user (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, age INTEGER)",
    );
    return client;
  };

  it("creates, finds, updates, counts and deletes", async () => {
    const db = await setup();
    expect(await db.user.create({ name: "Luka", age: 30 })).toMatchObject({ id: 1, name: "Luka" });
    await db.user.create({ name: "Ann", age: 25 });
    expect(await db.user.count()).toBe(2);
    expect((await db.user.find({ orderBy: { age: "asc" } })).map((u) => u["name"])).toEqual([
      "Ann",
      "Luka",
    ]);
    expect((await db.user.find({ take: 1, skip: 1, orderBy: { age: "asc" } }))[0]?.["name"]).toBe(
      "Luka",
    );
    expect(await db.user.findOne({ where: { name: "Nobody" } })).toBeNull();
    expect(await db.user.update({ id: 1 }, { age: 31 })).toMatchObject({ age: 31 });
    await db.user.delete({ id: 1 });
    expect(await db.user.count()).toBe(1);
    await db.$disconnect();
  });

  it("binds values as parameters and validates identifiers", async () => {
    const db = await setup();
    await db.user.create({ name: "x'); DROP TABLE user;--" });
    expect(await db.user.count()).toBe(1);
    expect(await db.user.find({ where: { name: "' OR '1'='1" } })).toEqual([]);
    await expect(db.user.find({ where: { "name; DROP TABLE user": 1 } })).rejects.toMatchObject({
      code: "IONIC_DATABASE_IDENT",
    });
    await expect(db.user.delete({})).rejects.toMatchObject({ code: "IONIC_DATABASE_UNSCOPED" });
  });

  it("rolls back failed transactions and commits successful ones", async () => {
    const db = await setup();
    await expect(
      db.$transaction(async (tx) => {
        await tx.user.create({ name: "temp" });
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await db.user.count()).toBe(0);
    await db.$transaction(async (tx) => {
      await tx.user.create({ name: "kept" });
    });
    expect(await db.user.count()).toBe(1);
  });
});

describe("transaction isolation (regression)", () => {
  it("queries issued outside a running transaction are not rolled back with it", async () => {
    const db = createDatabase({ provider: "sqlite", url: ":memory:" });
    await db.$execute("CREATE TABLE user (id INTEGER PRIMARY KEY, name TEXT)");
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const tx = db.$transaction(async (t) => {
      await t.user.create({ name: "in-tx" });
      await gate; // transaction is open while an outside write is requested
      throw new Error("rollback");
    });
    const outside = db.user.create({ name: "outside" });
    release();
    await expect(tx).rejects.toThrow("rollback");
    await outside;
    expect((await db.user.find()).map((u) => u["name"])).toEqual(["outside"]);
  });

  it("retries the connection after a failed connect", async () => {
    let attempts = 0;
    const db = createDatabase({
      adapter: {
        name: "sqlite",
        async connect() {
          if (++attempts === 1) throw new Error("down");
        },
        async disconnect() {},
        async execute() {
          return [];
        },
      },
    });
    await expect(db.user.find()).rejects.toThrow("down");
    await expect(db.user.find()).resolves.toEqual([]);
  });
});
