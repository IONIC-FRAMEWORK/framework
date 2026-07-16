# Compiler IR & Rust migration path

Stable Intermediate Representation and migration strategy. IR shapes in `@ionicfw/compiler` are versioned (`IonicIR.version: 1`). See [MASTER.md](./MASTER.md).

## Pipeline

```text
source (TSX/TS)
    → parse
    → IonicIR (version: 1)
    → optimize (tree-shake, DCE, static, partial hydration marks)
    → emit (ssr | client | island | static)
    → manifest (AppManifest v1)
```

Internal modules (single npm package):

| Module | Role |
|---|---|
| `parse` | TS/TSX → raw IR |
| `ir` | types, validators, version |
| `optimize` | DCE, tree-shake, static hoist, island mark |
| `emit` | SSR / client / island / static codegens |
| `serialize` | IR ↔ JSON (schema in `schemas/ir`) |
| `manifest` | IR → `AppManifest` |

Pipeline stages remain swappable via `createCompilerPipeline`.

## Why a frozen IR

`IonicIR` / `IrNode` is the **language** between frontends (TS parser today, Rust later) and backends (optimize/emit).

A future Rust implementation must:

- Accept IR `version: 1` (or implement negotiated upgrades)
- Preserve node kinds (`component`, `element`, `signal_read`, `effect`, `island`, …)
- Emit equivalent `EmitResult` shapes and a valid `AppManifest`

Apps never import parser internals — only emitted runtime code and public compiler APIs at build time.

## Optimization flags

| Flag | Intent |
|---|---|
| `treeShake` | Drop unused exports/modules |
| `deadCodeElimination` | Remove unreachable IR |
| `staticOptimization` | Hoist static subtrees |
| `partialHydration` | Mark islands / selective hydrate roots |
| `minify` | Production code size |

## JSON Schema

Authoritative machine contract lives at `schemas/ir/` (populated when Phase 3 begins). Contract tests validate serialize/parse against that schema ([testing-strategy.md](./testing-strategy.md)).

## Rust migration (non-breaking)

1. Freeze IR v1 + publish JSON Schema under `schemas/ir/`  
2. Keep TypeScript pipeline as reference implementation  
3. Add `crates/ionic-compiler` that deserializes IR JSON (later: binary)  
4. Implement **optimize + emit** in Rust first; **parse** last  
5. CLI / env `IONIC_COMPILER=ts|rust` selects stage implementations behind `createCompilerPipeline`  
6. Contract snapshot tests must pass on both backends for N releases before TS optimize/emit deprecation  
7. Applications never change  

```text
crates/                 # reserved in monorepo today
└── ionic-compiler/     # future Rust crate
```

Related: [build-pipeline.md](./build-pipeline.md), [rendering-pipeline.md](./rendering-pipeline.md), [testing-strategy.md](./testing-strategy.md).
