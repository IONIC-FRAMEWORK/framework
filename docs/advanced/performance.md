# Advanced: Performance

Targets and levers: [architecture/performance.md](../architecture/performance.md)

## Levers you control today

- Signal granularity (avoid broad effects)
- Route prefetch + lazy loaders
- Streaming SSR for TTFB
- Partial hydration / islands
- Tree-shake imports from `@ionicfw/*`

## Measurement

Framework harness (honest, reproducible):

```bash
pnpm build
pnpm bench
# or: ionic benchmark
```

See [benchmarks/README.md](../../benchmarks/README.md) for metrics, flags (`--json`, `--case`, `--compare`), and comparison notes.

Package benches: `pnpm --filter @ionicfw/signals|router|runtime|server bench`
