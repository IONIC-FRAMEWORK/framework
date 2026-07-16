/**
 * @ionicfw/shared — public API
 *
 * Kernel types used across all IONIC Framework packages.
 * This package must remain dependency-free (runtime) and tree-shakeable.
 */

export type { Result, Ok, Err } from "./result.js";
export { ok, err, isOk, isErr, mapOk, mapErr, unwrap, unwrapOr } from "./result.js";

export type {
  Diagnostic,
  DiagnosticSeverity,
  DiagnosticFix,
  DiagnosticRange,
} from "./diagnostic.js";
export { createDiagnostic } from "./diagnostic.js";

export type { PackageMeta, FrameworkVersion } from "./meta.js";
export { FRAMEWORK_NAME, FRAMEWORK_SCOPE, CURRENT_VERSION } from "./meta.js";

export type { NotImplementedError } from "./errors.js";
export { notImplemented, IonicError } from "./errors.js";
