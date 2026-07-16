# Performance strategy

Targets and mechanisms. Measurement harnesses land with runtime/compiler phases; SLOs are locked now.

## SLOs

| Metric | Target |
|---|---|
| Cold start (runtime init) | &lt; 20ms |
| Hot reload | Instant (island/module invalidation) |
| Bundle size | Minimal tree-shakeable ESM |
| Memory | Minimal residency |
| SSR | Streaming; low TTFB |
| SEO | Excellent via SSR + static optimization |

## Levers

| Lever | Mechanism |
|---|---|
| Cold start | Minimal boot; lazy route modules; no giant framework singleton |
| Bundles | ESM export maps; DCE; tree-shake; island code-splitting |
| SSR | `renderToStream`; static shells for data-free routes |
| Updates | Signal granularity; no full-tree VDOM diff |
| HMR | Invalidate module / rehydrate island; full reload as fallback |
| Server | Cheap `RequestContext`; pooled DB; avoid per-request heavy config reloads |

## Anti-patterns

- Shipping a React-compatible reconciler “for ecosystem”  
- Default full-page client fetch of the entire route table on boot  
- Eager-loading all auth providers and AI SDKs in the client bundle  

## Governance

Regressions against bench fixtures fail CI once the harness exists (see [testing-strategy.md](./testing-strategy.md)). Architecture changes that trade DX for large runtime cost require an amendment in [MASTER.md](./MASTER.md).

Related: [rendering-pipeline.md](./rendering-pipeline.md), [build-pipeline.md](./build-pipeline.md), [runtime-lifecycle.md](./runtime-lifecycle.md).
