/**
 * @ionicfw/ui — theming + animation helpers (framework-agnostic, no DOM required for SSR).
 *
 * Implemented: theme tokens → CSS string (SSR-safe), `applyTheme` for the browser,
 * `animate` (Web Animations API wrapper). A component library is NOT included yet.
 */

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeOptions {
  readonly mode?: ThemeMode;
  /** CSS custom properties, keys with or without leading `--`. */
  readonly cssVariables?: Readonly<Record<string, string>>;
  /** Target element (defaults to `document.documentElement`). */
  readonly target?: ThemeTarget;
}

/** Minimal element surface so the helper is testable without a DOM. */
export interface ThemeTarget {
  setAttribute(name: string, value: string): void;
  style: { setProperty(name: string, value: string): void };
}

const VAR_NAME = /^[a-zA-Z0-9_-]+$/;

function cssVarName(key: string): string {
  const bare = key.replace(/^--/, "");
  if (!VAR_NAME.test(bare)) throw new Error(`Invalid CSS variable name: ${key}`);
  return `--${bare}`;
}

function safeValue(value: string): string {
  // Disallow constructs that could break out of a declaration / style block.
  if (/[;{}<>]|\/\*|\*\//.test(value)) throw new Error(`Unsafe CSS value: ${value}`);
  return value;
}

/** Render theme variables as a `:root{...}` CSS string for SSR `<style>` injection. */
export function themeCss(variables: Readonly<Record<string, string>>): string {
  const body = Object.entries(variables)
    .map(([k, v]) => `${cssVarName(k)}:${safeValue(v)}`)
    .join(";");
  return `:root{${body}}`;
}

export function resolveMode(mode: ThemeMode, prefersDark: boolean): "light" | "dark" {
  return mode === "system" ? (prefersDark ? "dark" : "light") : mode;
}

/** Apply theme mode + variables to an element in the browser. Returns the resolved mode. */
export function applyTheme(options: ThemeOptions = {}): "light" | "dark" {
  const g = globalThis as {
    document?: { documentElement: ThemeTarget };
    matchMedia?: (q: string) => { matches: boolean };
  };
  const target = options.target ?? g.document?.documentElement;
  if (!target)
    throw new Error("applyTheme: no target element (not in a browser?). Pass options.target.");
  const prefersDark = g.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  const resolved = resolveMode(options.mode ?? "system", prefersDark);
  target.setAttribute("data-theme", resolved);
  for (const [k, v] of Object.entries(options.cssVariables ?? {})) {
    target.style.setProperty(cssVarName(k), safeValue(v));
  }
  return resolved;
}

export interface Animatable {
  animate(keyframes: unknown, options?: unknown): { finished: Promise<unknown>; cancel(): void };
}

/** Thin wrapper over `Element.animate`; resolves when the animation finishes. */
export async function animate(
  element: Animatable,
  keyframes: unknown,
  options?: unknown,
): Promise<void> {
  if (typeof element?.animate !== "function") {
    throw new Error("animate: element does not support the Web Animations API");
  }
  await element.animate(keyframes, options).finished;
}
