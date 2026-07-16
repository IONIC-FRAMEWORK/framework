# Advanced: Compiler IR

IONIC freezes **IonicIR v1** so a Rust compiler can replace TypeScript stages without breaking apps.

Pipeline: parse → IR → optimize → emit → **AppManifest**.

Details: [architecture/compiler-ir.md](../architecture/compiler-ir.md)

## Swap

`IONIC_COMPILER=ts|rust` selects stage implementations behind `createCompilerPipeline`.

## Best practice

Treat IR JSON Schema under `schemas/ir/` as the contract for Rust migration (populate as Phase 3 completes).
