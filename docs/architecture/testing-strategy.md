# Testing strategy

Quality strategy for the framework and for applications. Aligns with IR/Rust migration ([compiler-ir.md](./compiler-ir.md)).

## Pyramid

```text
        E2E (playwright)          — examples critical paths (Phase 6+)
     Integration                  — server + router + SSR page
   Contract                       — IR schema, AppManifest, plugin hook order
 Unit (vitest)                    — shared, signals, IR validators, matchers
```

Perf benches sit beside the pyramid (not a substitute for correctness tests).

## Unit tests

| Area | Focus |
|---|---|
| `@ionicfw/shared` | Result helpers, Diagnostic shape, config defaults |
| `@ionicfw/signals` | signal / computed / effect / batch semantics |
| `@ionicfw/compiler` ir | validators, version, serialize round-trip |
| `@ionicfw/router` | path matching, param extraction |
| `@ionicfw/server` | middleware composition, response serialization |

Tooling: **Vitest**. Prefer pure functions and fake timers; avoid network in unit tests.

## Contract tests (Rust-critical)

1. **IR fixtures** under `packages/compiler/test/fixtures/`  
   - Input source or IR JSON → optimize/emit snapshots  
   - Schema validation against `schemas/ir/*.json`  
2. **AppManifest** shape snapshots — version field and required keys  
3. **Plugin hook order** — deterministic invocation order for duplicate registrations and discovery  

When `IONIC_COMPILER=rust` exists, contract tests run **both** backends and compare snapshots (AST-stable or byte-stable per fixture metadata).

## Integration tests

- Spin `createServer` with a tiny fixture app  
- Assert HTML contains hydrate IDs and API `GET` returns JSON  
- RequestContext isolation across concurrent requests  

## E2E tests

- Playwright against `examples/hello-world` (and later richer examples)  
- Cover: first paint, hydrate interactivity, client navigation, one auth happy-path when available  

## Performance benches

| Benchmark | Target (SLO) |
|---|---|
| Runtime cold init | &lt; 20ms |
| SSR TTFB (fixture page) | tracked; regress alert |
| Client hydration of N islands | tracked |

Benches fail CI on regression beyond agreed thresholds once harness exists (Phase 4+).

## Coverage expectations

| Package | Expectation |
|---|---|
| `shared`, `signals`, `compiler/ir` | High |
| `router` matchers, `server` middleware core | High |
| CLI command adapters | Moderate (orchestration) |
| UI cosmetic helpers | Best-effort |

## What not to test

- Third-party SaaS availability (OAuth providers, deploy PaaS) — mock adapters  
- Snapshotting entire minified bundles without normalization  

Related: [compiler-ir.md](./compiler-ir.md), [performance.md](./performance.md), [MASTER.md](./MASTER.md).
