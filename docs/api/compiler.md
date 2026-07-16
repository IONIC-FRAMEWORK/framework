# API: Compiler

Package: `@ionicfw/compiler` · [packages/compiler/docs/API.md](../../packages/compiler/docs/API.md)

## Pipeline

`createCompilerPipeline` — parse → IR → optimize → emit (stages swappable for Rust).

## IR

`IonicIR` version **1** — see [advanced/compiler-ir](../advanced/compiler-ir.md) and [architecture/compiler-ir.md](../architecture/compiler-ir.md).

Depends only on `@ionicfw/shared`. Never imports runtime.
