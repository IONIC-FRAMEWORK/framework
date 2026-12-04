# Quick start

> IONIC Framework (`@ionicfw/*`) is an independent project, unrelated to the Ionic mobile framework. It is pre-1.0; see [STATUS.md](../STATUS.md) for what is implemented.

## Requirements

- Node.js **≥ 22.13** (SQLite support uses the built-in `node:sqlite`; other packages run on Node ≥ 20)
- pnpm 9 (`npm i -g pnpm@9`)

## 1. Run the example (2 minutes)

```bash
git clone https://github.com/IONIC-FRAMEWORK/framework.git
cd framework
pnpm install
pnpm build                     # builds all 13 packages
cd examples/hello-world
pnpm build && pnpm start       # → http://localhost:3000
```

Try it:

```bash
curl localhost:3000/api/notes
TOKEN=$(curl -s -X POST localhost:3000/api/login -H 'content-type: application/json' \
  -d '{"username":"demo","password":"demo-password"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')
curl -X POST localhost:3000/api/notes -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' -d '{"title":"Hello"}'
```

Then open `/notes`. The example covers SSR pages, a layout, a dynamic route, SQLite, JWT login, a JSON API, and `public/` files.

## 2. Create your own app

Create it **outside** the framework checkout (the CLI refuses to scaffold inside the monorepo):

```bash
cd ..
node framework/packages/cli/dist/bin/ionic.js create my-app
cd my-app
pnpm install
pnpm dev          # SSR dev server on http://localhost:3000 (restart to pick up changes; no HMR yet)
pnpm build        # production build → .ionic/dist
pnpm start        # node .ionic/dist/server.mjs  (PORT / HOST env vars)
```

Before the first npm release, `create` links your app to the local checkout through a pnpm workspace. After packages are published it uses the registry instead.

## 3. Verify the framework itself

```bash
pnpm run ci       # build, typecheck, lint, unit + e2e tests, architecture checks
pnpm bench        # reproducible micro/HTTP benchmarks (numbers are machine-specific)
```

Next: [Your first app](./first-app.md) · [Routing](../guides/router.md) · [Database](../guides/database.md) · [Auth](../guides/auth.md)
