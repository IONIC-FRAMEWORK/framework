/**
 * @ionicfw/compiler — IR types and pipeline contracts.
 *
 * Phase 1 freezes these shapes so a future Rust rewrite can honor the same IR.
 * Phase 3 implements parse / optimize / emit.
 */

export type {
  IonicIR,
  IrModule,
  IrNode,
  IrProp,
  Entrypoint,
  EntrypointKind,
  OptimizationFlags,
  SourceLocation,
  EmitTarget,
  EmitResult,
  ParseResult,
} from "./ir.js";

export type {
  CompilerPipeline,
  ParseStage,
  OptimizeStage,
  EmitStage,
  CompilerOptions,
} from "./pipeline.js";

export { createCompilerPipeline, defaultOptimizationFlags } from "./pipeline.js";

export type {
  BuildAppOptions,
  BuildAppResult,
  BuildRouteInput,
  BuiltRoute,
} from "./build-app.js";
export { buildApp } from "./build-app.js";
