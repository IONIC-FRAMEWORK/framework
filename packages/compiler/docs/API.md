# API Reference — @ionicfw/compiler

## Pipeline

| Export | Description |
|---|---|
| `createCompilerPipeline(stages?)` | Build a parse/optimize/emit pipeline |
| `defaultOptimizationFlags(overrides?)` | Default optimization flag set |
| `CompilerOptions` | `rootDir`, entrypoints, optimizations, target |
| `CompilerPipeline.compile(options)` | Full compile (Phase 3) |

## IR types

| Type | Description |
|---|---|
| `IonicIR` | Modules + entrypoints + optimization flags + `version: 1` |
| `IrModule` | One source module in IR form |
| `IrNode` | Discriminated AST-like node union |
| `IrProp` | Component/element property |
| `Entrypoint` | page / api / layout / client / server |
| `EmitResult` | Emitted code + optional source map + assets |
| `ParseResult` | IR + diagnostics |

Until Phase 3, stage methods throw `IONIC_NOT_IMPLEMENTED` / return `err`.
