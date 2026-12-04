# Your first app

Build a small notes app: a page, a dynamic route, a database, and an API.

## Files

```
my-app/
  app/
    layout.ts          # wraps every page
    index.ts           # GET /
    notes/[id].ts      # GET /notes/:id
    api/notes/route.ts # GET/POST /api/notes (JSON)
    _db.ts             # private module (underscore = never routed)
  public/              # served at / (robots.txt, images, ...)
  ionic.config.json
```

## Database (`app/_db.ts`)

```ts
import { createDatabase } from "@ionicfw/database";

export interface Note { id: number; title: string }
export const db = createDatabase<{ note: Note }>({ provider: "sqlite", url: "./notes.db" });

let ready: Promise<void> | null = null;
export const init = () =>
  (ready ??= db.$execute("CREATE TABLE IF NOT EXISTS note (id INTEGER PRIMARY KEY, title TEXT NOT NULL)").then(() => {}));
```

Add `@ionicfw/database` to `dependencies`. Avoid top-level `await` in app modules (the dev loader does not support it); use a lazy `init()` like this one.

## Page with a param (`app/notes/[id].ts`)

```ts
import { h } from "@ionicfw/runtime";
import { db, init } from "../_db.js";

export const title = "Note";

export default async function NotePage({ params }: { params: Record<string, string | string[] | undefined> }) {
  await init();
  const note = await db.note.findOne({ where: { id: Number(params["id"]) } });
  return note ? h("main", null, h("h1", null, note.title)) : h("main", null, "Not found");
}
```

Text and attribute values are HTML-escaped. `javascript:` URLs in `href`/`src` are blocked.

## API (`app/api/notes/route.ts`)

```ts
import { db, init } from "../../_db.js";

export async function GET() {
  await init();
  return db.note.find();                       // plain values are sent as JSON
}

export async function POST({ request }: { request: Request }) {
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  if (typeof body?.title !== "string") return new Response("title required", { status: 400 });
  await init();
  return Response.json(await db.note.create({ title: body.title.slice(0, 200) }), { status: 201 });
}
```

Built-in protections: request bodies over 1 MiB are rejected (413), and cross-site `POST`/`PUT`/`PATCH`/`DELETE` requests are rejected (403). Methods you don't export return 405. Add authentication with `@ionicfw/auth` (see [auth guide](../guides/auth.md) and `examples/hello-world/app/_auth.ts`).

## Run

```bash
pnpm dev                # development (SSR, TypeScript loaded on the fly)
pnpm build && pnpm start
ionic deploy --target docker   # writes a Dockerfile
```
