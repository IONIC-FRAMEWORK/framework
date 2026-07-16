# IONIC Framework benchmarks

Honest, reproducible measurement tools. **Results are not fabricated** — they reflect your machine, Node version, and whether Turbo cache is warm.

## Run

```bash
# from monorepo root (build packages first for most cases)
pnpm build
pnpm bench

# or
node benchmarks/run.mjs

# JSON export (written to benchmarks/results/ — gitignored)
node benchmarks/run.mjs --json

# single case
node benchmarks/run.mjs --case=signals --skip-build

# compare to a prior JSON report (deltas only)
node benchmarks/run.mjs --json --compare=benchmarks/results/baseline.json

# via CLI (from monorepo)
ionic benchmark
ionic benchmark -- --case=ssr --skip-build
```

## Cases

| Case | Metric |
|------|--------|
| `startup` | Cold `import()` of signals / runtime / router dist |
| `build` | Wall time of filtered `pnpm … build` (Turbo cache may help) |
| `bundle` | Sum of `packages/*/dist/**/*.js` sizes (kB) |
| `runtime` | `renderToString` of a small tree |
| `memory` | `heapUsed` after N signals + effects |
| `ssr` | `@ionicfw/server` `renderPage` |
| `router` | `matchRoutes` + `router.push` |
| `signals` | Write / effect / batch ops/s |

## Reproducibility

1. Same **Node major** (≥20)
2. Run `pnpm build` before cases that need `dist/`
3. Document whether Turbo cache was warm (`build` case notes this)
4. Prefer `--json` + commit baselines outside git (or CI artifacts)
5. Optional: `node --expose-gc benchmarks/run.mjs` for clearer memory deltas

## Future framework comparison

JSON reports use `suite: "ionicfw"` and a stable metric list. A future harness can load React/Vue fixtures into the **same schema** and print deltas with `--compare`. Do not claim wins without that protocol.

## Related

- Package benches: `pnpm --filter @ionicfw/signals|router|runtime|server bench`
- [docs/advanced/performance.md](../docs/advanced/performance.md)
