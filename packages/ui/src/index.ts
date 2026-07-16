/**
 * @ionicfw/ui — UI primitives (glassmorphism-ready, dark mode, a11y)
 */

import { notImplemented } from "@ionicfw/shared";

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeOptions {
  readonly mode?: ThemeMode;
  readonly cssVariables?: Readonly<Record<string, string>>;
}

/**
 * Apply theme (dark mode by default via system preference).
 * @throws Deferred until runtime/UI phase
 */
export function applyTheme(_options?: ThemeOptions): void {
  notImplemented("ui.applyTheme", "Phase 4+");
}

/**
 * Animation utility stub — CSS-first helpers in later phases.
 * @throws Deferred
 */
export function animate(
  _element: unknown,
  _keyframes: unknown,
  _options?: unknown,
): void {
  notImplemented("ui.animate", "Phase 4+");
}

export const UI_PACKAGE_STATUS = "Phase 1 stub — primitives land with runtime" as const;
