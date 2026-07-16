# Package managers

The **framework monorepo** is a **pnpm workspace**. Use pnpm for developing `@ionicfw/*`.

```bash
corepack enable
corepack prepare pnpm@latest --activate
pnpm install
```

## npm / yarn (application projects)

Application templates may support npm or yarn once `ionic create` stabilizes. Prefer the lockfile the template ships.

## Workspace filter

```bash
pnpm --filter @ionicfw/signals test
pnpm --filter @ionicfw/router build
```

## Next

→ [Create a project](./create-project.md)
