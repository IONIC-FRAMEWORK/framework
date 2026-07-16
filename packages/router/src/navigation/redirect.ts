/**
 * Resolve redirect targets and apply base path.
 */

import type { Redirect } from "../types.js";

export function resolveRedirect(redirect: Redirect): {
  to: string;
  status: 301 | 302 | 307 | 308;
  external: boolean;
} {
  if (typeof redirect === "string") {
    return { to: redirect, status: 307, external: false };
  }
  return {
    to: redirect.to,
    status: redirect.status ?? 307,
    external: redirect.external ?? false,
  };
}

export function joinBase(base: string | undefined, path: string): string {
  if (!base || base === "/") return path;
  const b = base.replace(/\/$/, "");
  if (path.startsWith(b)) return path;
  return `${b}${path.startsWith("/") ? path : `/${path}`}`;
}

export function stripBase(base: string | undefined, pathname: string): string {
  if (!base || base === "/") return pathname || "/";
  const b = base.replace(/\/$/, "");
  if (pathname.startsWith(b)) {
    const rest = pathname.slice(b.length);
    return rest.startsWith("/") ? rest : `/${rest}` || "/";
  }
  return pathname || "/";
}
