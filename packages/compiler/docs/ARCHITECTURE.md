# Architecture — @ionicfw/compiler

## Responsibility

Turn application source into optimized bundles via a stable Intermediate Representation.

```text
source → parse → IonicIR → optimize → emit
```

## IR contract (frozen in Phase 1)

- `IonicIR.version` is `1`
- `IrNode` is a discriminated union including `component`, `element`, `signal_read`, `effect`, `island`, etc.
- Pipeline stages (`ParseStage`, `OptimizeStage`, `EmitStage`) are swappable

A future Rust compiler must honor the same IR shapes. See [docs/architecture/compiler-ir.md](../../../docs/architecture/compiler-ir.md).

## Boundaries

- May depend on `@ionicfw/shared` only
- Must never import `@ionicfw/runtime` or UI packages

## Status

Phase 1: types + stub pipeline. Phase 3: real parse/optimize/emit.
