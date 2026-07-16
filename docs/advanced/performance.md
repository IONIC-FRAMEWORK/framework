# Advanced: Performance

Targets and levers: [architecture/performance.md](../architecture/performance.md)

## Levers you control today

- Signal granularity (avoid broad effects)
- Route prefetch + lazy loaders
- Streaming SSR for TTFB
- Partial hydration / islands
- Tree-shake imports from `@ionicfw/*`

## Measurement

Package benches: `pnpm --filter @ionicfw/signals|router|runtime|server bench`
