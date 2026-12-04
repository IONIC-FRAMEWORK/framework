/**
 * Stable Intermediate Representation for IONIC Framework.
 *
 * Contract: any future Rust compiler MUST emit / consume equivalent shapes.
 * Breaking IR changes require a major version bump.
 */

export interface SourceLocation {
  readonly file: string;
  readonly startLine: number;
  readonly startColumn: number;
  readonly endLine: number;
  readonly endColumn: number;
}

export interface IrProp {
  readonly name: string;
  readonly value: IrNode;
  readonly loc?: SourceLocation;
}

/**
 * Discriminated IR node union — fine-grained reactivity aware (not VDOM).
 */
export type IrNode =
  | {
      readonly kind: "component";
      readonly name: string;
      readonly props: readonly IrProp[];
      readonly children: readonly IrNode[];
      readonly loc?: SourceLocation;
    }
  | {
      readonly kind: "element";
      readonly tag: string;
      readonly props: readonly IrProp[];
      readonly children: readonly IrNode[];
      readonly loc?: SourceLocation;
    }
  | { readonly kind: "text"; readonly value: string; readonly loc?: SourceLocation }
  | { readonly kind: "static"; readonly value: unknown; readonly loc?: SourceLocation }
  | { readonly kind: "signal_read"; readonly id: string; readonly loc?: SourceLocation }
  | {
      readonly kind: "signal_write";
      readonly id: string;
      readonly value: IrNode;
      readonly loc?: SourceLocation;
    }
  | {
      readonly kind: "effect";
      readonly deps: readonly string[];
      readonly body: readonly IrNode[];
      readonly loc?: SourceLocation;
    }
  | {
      readonly kind: "computed";
      readonly id: string;
      readonly deps: readonly string[];
      readonly body: IrNode;
      readonly loc?: SourceLocation;
    }
  | {
      readonly kind: "island";
      readonly id: string;
      readonly children: readonly IrNode[];
      readonly loc?: SourceLocation;
    }
  | {
      readonly kind: "fragment";
      readonly children: readonly IrNode[];
      readonly loc?: SourceLocation;
    }
  | { readonly kind: "expression"; readonly code: string; readonly loc?: SourceLocation };

export interface IrModule {
  readonly id: string;
  readonly filename: string;
  readonly body: readonly IrNode[];
  readonly exports: readonly string[];
  /** Import specifiers keyed by local binding */
  readonly imports: Readonly<Record<string, string>>;
}

export type EntrypointKind = "page" | "api" | "layout" | "client" | "server";

export interface Entrypoint {
  readonly kind: EntrypointKind;
  readonly moduleId: string;
  readonly routePath?: string;
}

export interface OptimizationFlags {
  readonly treeShake: boolean;
  readonly deadCodeElimination: boolean;
  readonly staticOptimization: boolean;
  readonly partialHydration: boolean;
  readonly minify: boolean;
}

export interface IonicIR {
  readonly modules: readonly IrModule[];
  readonly entrypoints: readonly Entrypoint[];
  readonly optimizations: OptimizationFlags;
  readonly version: 1;
}

export type EmitTarget = "ssr" | "client" | "island" | "static";

export interface EmitResult {
  readonly target: EmitTarget;
  readonly code: string;
  readonly map?: string;
  readonly assets: readonly string[];
}

export interface ParseResult {
  readonly ir: IonicIR;
  readonly diagnostics: readonly import("@ionicfw/shared").Diagnostic[];
}
