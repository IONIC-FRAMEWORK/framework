import type { Diagnostic } from "@ionicfw/shared";
import { IonicError } from "@ionicfw/shared";

export type { Diagnostic };

export class CliError extends IonicError {
  readonly exitCode: 0 | 1 | 2;
  readonly diagnostics: readonly Diagnostic[];

  constructor(
    message: string,
    options?: {
      code?: string;
      exitCode?: 0 | 1 | 2;
      diagnostics?: readonly Diagnostic[];
      cause?: unknown;
    },
  ) {
    super(options?.code ?? "IONIC_CLI", message, {
      cause: options?.cause,
    });
    this.name = "CliError";
    this.exitCode = options?.exitCode ?? 1;
    this.diagnostics = options?.diagnostics ?? [];
  }
}

export function isCliError(error: unknown): error is CliError {
  return error instanceof CliError;
}
