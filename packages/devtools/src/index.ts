/**
 * @ionicfw/devtools — in-process diagnostics collection.
 *
 * Collects structured diagnostics in a bounded buffer, notifies subscribers and
 * optionally mirrors to a console-like sink. A browser overlay is NOT implemented.
 */

import type { Diagnostic } from "@ionicfw/shared";

export interface DevtoolsOptions {
  readonly enabled?: boolean;
  /** Max diagnostics retained (oldest dropped). Default 200. */
  readonly maxEntries?: number;
  /** Mirror diagnostics to this sink (e.g. `console`). Default: none. */
  readonly sink?: Pick<Console, "error" | "warn" | "info">;
}

export type DiagnosticListener = (diagnostic: Diagnostic) => void;

export interface DevtoolsHandle {
  report(diagnostic: Diagnostic): void;
  /** Snapshot of retained diagnostics, oldest first. */
  entries(): readonly Diagnostic[];
  subscribe(listener: DiagnosticListener): () => void;
  clear(): void;
  flush(): Promise<void>;
}

export function formatDiagnostic(d: Diagnostic): string {
  const where = d.file
    ? ` (${d.file}${d.range ? `:${d.range.startLine}:${d.range.startColumn}` : ""})`
    : "";
  const hint = d.hint ? `\n  hint: ${d.hint}` : "";
  return `[${d.code}] ${d.severity}: ${d.message}${where}${hint}`;
}

export function createDevtools(options: DevtoolsOptions = {}): DevtoolsHandle {
  const enabled = options.enabled ?? true;
  const max = Math.max(1, options.maxEntries ?? 200);
  const buffer: Diagnostic[] = [];
  const listeners = new Set<DiagnosticListener>();

  return {
    report(diagnostic) {
      if (!enabled) return;
      buffer.push(diagnostic);
      if (buffer.length > max) buffer.splice(0, buffer.length - max);
      if (options.sink) {
        const line = formatDiagnostic(diagnostic);
        if (diagnostic.severity === "error") options.sink.error(line);
        else if (diagnostic.severity === "warning") options.sink.warn(line);
        else options.sink.info(line);
      }
      for (const l of [...listeners]) {
        try {
          l(diagnostic);
        } catch {
          // a faulty listener must not break reporting
        }
      }
    },
    entries: () => [...buffer],
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    clear() {
      buffer.length = 0;
    },
    async flush() {
      /* in-memory only: nothing to flush */
    },
  };
}
