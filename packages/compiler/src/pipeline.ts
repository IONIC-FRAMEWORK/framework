/**
 * Compiler pipeline contract: source → parse → IR → optimize → emit
 *
 * Stages are intentionally separate so the Rust rewrite can replace
 * implementations without changing the public pipeline shape.
 */

import type { Result } from "@ionicfw/shared";
import { err, notImplemented } from "@ionicfw/shared";
import type {
  EmitResult,
  EmitTarget,
  IonicIR,
  OptimizationFlags,
  ParseResult,
} from "./ir.js";

export interface CompilerOptions {
  readonly rootDir: string;
  readonly entrypoints?: readonly string[];
  readonly optimizations?: Partial<OptimizationFlags>;
  readonly target?: EmitTarget;
}

export interface ParseStage {
  parse(sourceFiles: readonly string[], options: CompilerOptions): Result<ParseResult, Error>;
}

export interface OptimizeStage {
  optimize(ir: IonicIR, flags: OptimizationFlags): Result<IonicIR, Error>;
}

export interface EmitStage {
  emit(ir: IonicIR, target: EmitTarget): Result<EmitResult, Error>;
}

export interface CompilerPipeline {
  readonly parse: ParseStage;
  readonly optimize: OptimizeStage;
  readonly emit: EmitStage;
  compile(options: CompilerOptions): Result<{ ir: IonicIR; output: EmitResult }, Error>;
}

export function defaultOptimizationFlags(
  overrides?: Partial<OptimizationFlags>,
): OptimizationFlags {
  return {
    treeShake: true,
    deadCodeElimination: true,
    staticOptimization: true,
    partialHydration: true,
    minify: false,
    ...overrides,
  };
}

const stubParse: ParseStage = {
  parse() {
    notImplemented("compiler.parse", "Phase 3");
  },
};

const stubOptimize: OptimizeStage = {
  optimize() {
    notImplemented("compiler.optimize", "Phase 3");
  },
};

const stubEmit: EmitStage = {
  emit() {
    notImplemented("compiler.emit", "Phase 3");
  },
};

/**
 * Create the default TypeScript compiler pipeline (stubs until Phase 3).
 */
export function createCompilerPipeline(
  stages?: Partial<Pick<CompilerPipeline, "parse" | "optimize" | "emit">>,
): CompilerPipeline {
  const parse = stages?.parse ?? stubParse;
  const optimize = stages?.optimize ?? stubOptimize;
  const emit = stages?.emit ?? stubEmit;

  return {
    parse,
    optimize,
    emit,
    compile(options) {
      // Pipeline wiring exists; stages throw notImplemented until Phase 3.
      void options;
      return err(
        new Error(
          "@ionicfw/compiler: compile() is not implemented yet. Planned for Phase 3.",
        ),
      );
    },
  };
}
