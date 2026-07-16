/**
 * Shared error utilities for stub phases and future runtime errors.
 */

export class IonicError extends Error {
  readonly code: string;

  constructor(code: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "IonicError";
    this.code = code;
  }
}

export type NotImplementedError = IonicError & { readonly code: "IONIC_NOT_IMPLEMENTED" };

export function notImplemented(feature: string, phaseHint?: string): never {
  const hint = phaseHint ? ` Planned for ${phaseHint}.` : "";
  throw new IonicError(
    "IONIC_NOT_IMPLEMENTED",
    `${feature} is not implemented yet.${hint} See docs/roadmap.md for phase status.`,
  );
}
