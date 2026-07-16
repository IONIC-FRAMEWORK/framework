# Development setup

```bash
pnpm install
pnpm build
pnpm verify:phase1
```

## Workflow

1. Create a branch
2. Make focused changes (one package when possible)
3. `pnpm --filter @ionicfw/<pkg> test`
4. Update package docs if the public API changes
5. Open a PR with summary + test plan

## Commits

Prefer clear messages (“why”). Do not commit secrets or `dist/` / `node_modules/`.

## Docs

User-facing guides live under `docs/`. Package API deep-dives under `packages/*/docs/`.
