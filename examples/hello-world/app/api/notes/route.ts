import { notes } from "../../_data.js";

export function GET() {
  return [...notes.values()];
}

export async function POST({ request }: { request: Request }) {
  const input = (await request.json().catch(() => null)) as {
    title?: unknown;
    body?: unknown;
  } | null;
  if (!input || typeof input.title !== "string" || input.title.trim() === "") {
    return new Response(JSON.stringify({ error: "title is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  const id = String(notes.size + 1);
  const note = {
    id,
    title: input.title.slice(0, 200),
    body: typeof input.body === "string" ? input.body.slice(0, 5000) : "",
  };
  notes.set(id, note);
  return new Response(JSON.stringify(note), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}
