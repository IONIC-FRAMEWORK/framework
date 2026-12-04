# Hello IONIC example

A small but real IONIC app: layout, static + dynamic routes, a JSON API route and a static file.

```bash
pnpm install              # from the repo root
pnpm --filter @ionicfw/example-hello-world build   # needs packages built first: pnpm build
cd examples/hello-world
pnpm start                # node .ionic/dist/server.mjs → http://localhost:3000
```

| URL | What |
|-----|------|
| `/` | page (`app/index.ts`) wrapped by `app/layout.ts` |
| `/notes`, `/notes/1` | list page + dynamic route `app/notes/[id].ts` |
| `GET/POST /api/notes` | API route `app/api/notes/route.ts` |
| `/robots.txt` | served from `public/` |

Run `pnpm test` at the repo root: `tests/e2e` builds and boots this app and asserts on real HTTP responses.
