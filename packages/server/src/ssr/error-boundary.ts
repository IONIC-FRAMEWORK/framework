/**
 * SSR error boundaries — render fallbacks without crashing the stream.
 */

import { escapeHtml, h, type Child } from "@ionicfw/runtime";
import type { ErrorBoundaryFallback } from "./types.js";

export class SSRError extends Error {
  override readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "SSRError";
    this.cause = cause;
  }
}

export function renderErrorFallback(
  error: unknown,
  options: ErrorBoundaryFallback = {},
): string {
  const message =
    options.message ??
    (error instanceof Error ? error.message : "Something went wrong");
  const status = options.status ?? 500;
  return `<div data-ionic-error="${status}" role="alert">${escapeHtml(message)}</div>`;
}

export async function withErrorBoundary<T>(
  fn: () => T | Promise<T>,
  fallback: ErrorBoundaryFallback = {},
): Promise<T | string> {
  try {
    return await fn();
  } catch (error) {
    return renderErrorFallback(error, fallback);
  }
}

export function ErrorBoundary(props: {
  children?: Child;
  fallback?: Child;
}): Child {
  try {
    return props.children ?? null;
  } catch (error) {
    if (props.fallback) return props.fallback;
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    return h("div", { role: "alert" }, message);
  }
}
