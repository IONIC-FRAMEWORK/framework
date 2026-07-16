# Conventions (zero-config)

Canonical app conventions. Full tree: [folder-structure.md](./folder-structure.md). Architecture lock: [MASTER.md](./MASTER.md).

## Application layout

```text
app/
  index.tsx          → /
  about.tsx          → /about
  dashboard/
    users.tsx        → /dashboard/users
```

## API route handlers

```ts
export const GET = () => {
  return { message: "Hello" }
}
```

Handlers may read `getRequestContext()` for `user`, `db`, and request metadata once server/auth/database phases land.

## Optional config

Zero config by default. When needed:

```ts
// ionic.config.ts — IonicConfig (hand-written types in @ionicfw/shared)
export default {
  appDir: "app",
  server: { port: 3000 },
  plugins: [],
}
```

## Build output

```text
.ionic/dist/
  client/
  ssr/
  assets/
  app.manifest.json
```

## Environment

- `.env` loaded by tooling in later phases  
- Never commit secrets  
- Use `.env.example` for documentation  

## Database (Phase 8)

```ts
db.user.find()
db.user.create(...)
db.user.update(...)
db.user.delete(...)
```

## Deploy (Phase 10)

```bash
ionic deploy
```
