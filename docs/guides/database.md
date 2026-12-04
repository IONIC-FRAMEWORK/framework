# Database (SQLite)

Status: **SQLite implemented**; Postgres/MySQL/MongoDB are planned (they throw `IONIC_DATABASE_NOT_IMPLEMENTED`). Requires Node ≥ 22.13 (`node:sqlite`, experimental in Node 22).

```ts
import { createDatabase } from "@ionicfw/database";

const db = createDatabase({ provider: "sqlite", url: "./data.db" }); // or ":memory:"
await db.$execute("CREATE TABLE IF NOT EXISTS note (id INTEGER PRIMARY KEY, title TEXT NOT NULL)");

const note = await db.note.create({ title: "Hello" });
await db.note.find({ where: { title: "Hello" }, orderBy: { id: "desc" }, take: 10 });
await db.note.update({ id: note.id }, { title: "Updated" });
await db.note.count();
await db.note.delete({ id: note.id });

await db.$transaction(async (tx) => {   // rolls back if the callback throws
  await tx.note.create({ title: "atomic" });
});
await db.$disconnect();
```

- Connects lazily on first use. Schema management/migrations are **not** provided — create tables with `$execute`.
- All values are bound parameters. Model and column names must match `[A-Za-z_][A-Za-z0-9_]*` and are quoted.
- `update`/`delete` require a non-empty `where` (no accidental table-wide writes). `where` supports equality and `null` only.
- `$execute(sql, params)` is a parameterized escape hatch; never concatenate user input into `sql`.
