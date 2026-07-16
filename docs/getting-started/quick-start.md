# Quick start

Develop the **framework monorepo** (contributors and power users).

## Prerequisites

- Node.js **≥ 20**
- [pnpm](https://pnpm.io) (workspace package manager)

## Install and verify

```bash
git clone https://github.com/IONIC-FRAMEWORK/framework.git
cd framework
pnpm install
pnpm typecheck
pnpm build
pnpm test
pnpm verify:phase1
```

`verify:phase1` checks package dependency allowlists and required docs.

## Useful scripts

```bash
pnpm test
pnpm bench
pnpm --filter @ionicfw/signals test
pnpm --filter @ionicfw/router test
pnpm --filter @ionicfw/server test
pnpm --filter @ionicfw/runtime bench
```

## Create an app (CLI)

```bash
pnpm --filter @ionicfw/cli build
pnpm ionic create my-app
# or link globally: cd packages/cli && npm link
ionic doctor
```

`ionic build` / `ionic dev` may still await later compiler phases — see [roadmap](../roadmap.md).

## Next

→ [Your first app](./first-app.md) · [Installation](../installation/index.md)
