import type { Diagnostic } from "@ionicfw/shared";
import type { Logger } from "../logging/logger.js";

const SEVERITY_ORDER: Record<Diagnostic["severity"], number> = {
  error: 0,
  warning: 1,
  info: 2,
  hint: 3,
};

export function printDiagnostics(
  diagnostics: readonly Diagnostic[],
  logger: Logger,
): void {
  const sorted = [...diagnostics].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );

  for (const d of sorted) {
    const loc = d.file
      ? d.range
        ? `${d.file}:${d.range.startLine}:${d.range.startColumn}`
        : d.file
      : undefined;
    const head = loc ? `${d.code} ${loc}` : d.code;
    const line = `${head} — ${d.message}`;

    switch (d.severity) {
      case "error":
        logger.error(line);
        break;
      case "warning":
        logger.warn(line);
        break;
      default:
        logger.info(line);
        break;
    }

    if (d.hint) logger.info(`  hint: ${d.hint}`);
    if (d.fixes?.length) {
      for (const fix of d.fixes) {
        const id = fix.fixId ? ` [${fix.fixId}]` : "";
        logger.info(`  fix:${id} ${fix.title}`);
      }
    }
  }
}

export function hasErrors(diagnostics: readonly Diagnostic[]): boolean {
  return diagnostics.some((d) => d.severity === "error");
}

export function exitCodeFromDiagnostics(
  diagnostics: readonly Diagnostic[],
): 0 | 1 {
  return hasErrors(diagnostics) ? 1 : 0;
}
