# Spec: IONIC Framework Complete Architecture

**Date:** 2026-07-15  
**Status:** Written — awaiting user review before Phase 2 implementation  
**Canonical doc:** [../../architecture/MASTER.md](../../architecture/MASTER.md)

## Intent

Lock the full framework architecture as a senior-architect design. **No implementation code** in this change set beyond documentation and reserved empty directories (`crates/`, `schemas/ir/`).

## Scope covered

| Area | Doc |
|---|---|
| Folder structure | [folder-structure.md](../../architecture/folder-structure.md) |
| Package responsibilities | [packages.md](../../architecture/packages.md) |
| Dependency graph | [dependency-graph.md](../../architecture/dependency-graph.md) |
| Data flow | [data-flow.md](../../architecture/data-flow.md) |
| Rendering pipeline | [rendering-pipeline.md](../../architecture/rendering-pipeline.md) |
| Build pipeline | [build-pipeline.md](../../architecture/build-pipeline.md) |
| Runtime lifecycle | [runtime-lifecycle.md](../../architecture/runtime-lifecycle.md) |
| CLI lifecycle | [cli-lifecycle.md](../../architecture/cli-lifecycle.md) |
| Plugin system | [plugin-system.md](../../architecture/plugin-system.md) |
| Compiler + Rust migration | [compiler-ir.md](../../architecture/compiler-ir.md) |
| Performance | [performance.md](../../architecture/performance.md) |
| Security | [security.md](../../architecture/security.md) |
| Testing | [testing-strategy.md](../../architecture/testing-strategy.md) |

## Locked decisions (must not diverge in Phase 2+)

1. Fine-grained Signals + custom JSX; **no VDOM**  
2. Compiler ↔ Runtime bridge = **`AppManifest`** only (plus emitted modules)  
3. Hook-based **`IonicPlugin`**; specialized providers register via hooks  
4. **`RequestContext`** for per-request auth/db/diagnostics  
5. Zero-config defaults; optional `ionic.config.ts` with hand-written `IonicConfig` types  
6. TypeScript compiler now; Rust via swappable stages + `IONIC_COMPILER`  
7. No new npm packages for this lock; types live in `@ionicfw/shared`  
8. npm scope `@ionicfw/*`  

## Non-goals

- React compatibility mode  
- Public Vite/Webpack plugin API as the product surface  
- Implementing pipelines, CLI, or runtime in this spec cycle  

## Approval gate

Please review [MASTER.md](../../architecture/MASTER.md) and linked topic docs.  
After approval, the next step is an implementation plan for **Phase 2 — CLI** (writing-plans), not ad-hoc coding.

## Spec self-review notes

Performed at write time:

- AppManifest referenced consistently in MASTER, data-flow, build, runtime, compiler-ir, conventions  
- Plugin hooks listed once in plugin-system.md and referenced from CLI/build/AI  
- Dependency allowlist aligned with `scripts/verify-phase1.mjs`  
- No TBD/TODO placeholders left in MASTER  
- Reserved `crates/` and `schemas/ir/` documented without fake schema content  
