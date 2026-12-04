import { createDatabase } from "@ionicfw/database";

export interface Note {
  id: number;
  title: string;
  body: string;
  author: string;
}

/** SQLite via node:sqlite. DATABASE_URL may be a file path; default is in-memory. */
export const db = createDatabase<{ note: Note }>({
  provider: "sqlite",
  url: process.env["DATABASE_URL"] ?? ":memory:",
});

let ready: Promise<void> | null = null;

/** Create the schema and seed once per process (lazy, no top-level await). */
export function initDb(): Promise<void> {
  return (ready ??= (async () => {
    await db.$execute(
      "CREATE TABLE IF NOT EXISTS note (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', author TEXT NOT NULL)",
    );
    if ((await db.note.count()) === 0) {
      await db.note.create({
        title: "Welcome",
        body: "Rendered on the server by IONIC.",
        author: "system",
      });
      await db.note.create({ title: "Routing", body: "File paths become URLs.", author: "system" });
    }
  })());
}

export async function listNotes(): Promise<Note[]> {
  await initDb();
  return db.note.find({ orderBy: { id: "asc" } });
}

export async function getNote(id: number): Promise<Note | null> {
  await initDb();
  return db.note.findOne({ where: { id } });
}
