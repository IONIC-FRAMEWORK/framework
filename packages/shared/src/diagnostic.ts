/**
 * Structured diagnostics for beautiful errors, doctor checks, and AI fixes.
 */

export type DiagnosticSeverity = "error" | "warning" | "info" | "hint";

export interface DiagnosticRange {
  readonly startLine: number;
  readonly startColumn: number;
  readonly endLine: number;
  readonly endColumn: number;
}

export interface DiagnosticFix {
  readonly title: string;
  readonly description?: string;
  /** Machine-readable fix id for CLI auto-fix / AI tools */
  readonly fixId?: string;
}

export interface Diagnostic {
  readonly code: string;
  readonly message: string;
  readonly severity: DiagnosticSeverity;
  readonly hint?: string;
  readonly file?: string;
  readonly range?: DiagnosticRange;
  readonly fixes?: readonly DiagnosticFix[];
}

export function createDiagnostic(
  input: Omit<Diagnostic, "severity"> & { severity?: DiagnosticSeverity },
): Diagnostic {
  return {
    code: input.code,
    message: input.message,
    severity: input.severity ?? "error",
    ...(input.hint !== undefined ? { hint: input.hint } : {}),
    ...(input.file !== undefined ? { file: input.file } : {}),
    ...(input.range !== undefined ? { range: input.range } : {}),
    ...(input.fixes !== undefined ? { fixes: input.fixes } : {}),
  };
}
