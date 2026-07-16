/**
 * Pure RBAC helpers — safe to use with a fabricated AuthUser in tests.
 * Always enforce roles/permissions on the server, never only on the client.
 */

import type { AuthUser } from "./types.js";

export function hasRole(user: AuthUser | null | undefined, role: string): boolean {
  if (!user) return false;
  return user.roles.includes(role);
}

export function hasPermission(
  user: AuthUser | null | undefined,
  permission: string,
): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}

export function hasAnyRole(
  user: AuthUser | null | undefined,
  roles: readonly string[],
): boolean {
  if (!user) return false;
  return roles.some((r) => user.roles.includes(r));
}

export function hasAllPermissions(
  user: AuthUser | null | undefined,
  permissions: readonly string[],
): boolean {
  if (!user) return false;
  return permissions.every((p) => user.permissions.includes(p));
}
