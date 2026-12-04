import { requireUser } from "../../_auth.js";
import { db, initDb, listNotes } from "../../_db.js";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export function GET() {
  return listNotes();
}

export async function POST({ request }: { request: Request }) {
  const user = await requireUser(request);
  if (!user) return json({ error: "unauthorized" }, 401);
  const input = (await request.json().catch(() => null)) as {
    title?: unknown;
    body?: unknown;
  } | null;
  if (!input || typeof input.title !== "string" || input.title.trim() === "") {
    return json({ error: "title is required" }, 400);
  }
  await initDb();
  // Only whitelisted fields are written (no mass assignment of request JSON).
  const note = await db.note.create({
    title: input.title.slice(0, 200),
    body: typeof input.body === "string" ? input.body.slice(0, 5000) : "",
    author: user,
  });
  return json(note, 201);
}
