/**
 * Auth configuration — shape validation only (no secrets I/O).
 */

import type { AuthConfig, AuthProviderName, AuthStrategy } from "./types.js";

const PROVIDERS: readonly AuthProviderName[] = [
  "email",
  "google",
  "github",
  "discord",
];

const STRATEGIES: readonly AuthStrategy[] = ["session", "jwt"];

/**
 * Resolve config defaults without starting auth services.
 * TODO(Phase 9): load AUTH_SECRET / providers from ionic.config + env.
 */
export function resolveAuthConfig(input: AuthConfig = {}): {
  readonly strategy: AuthStrategy;
  readonly providers: readonly AuthProviderName[];
  readonly sessionCookie: string;
  readonly jwtTtlSeconds: number;
  readonly secret?: string;
  readonly redirectAllowlist: readonly string[];
} {
  const strategy = input.strategy ?? "session";
  if (!STRATEGIES.includes(strategy)) {
    throw new TypeError(
      `@ionicfw/auth: unknown strategy "${String(strategy)}". Expected: ${STRATEGIES.join(", ")}`,
    );
  }

  const providers = input.providers ?? (["email"] as const);
  for (const p of providers) {
    if (!PROVIDERS.includes(p)) {
      throw new TypeError(
        `@ionicfw/auth: unknown provider "${String(p)}". Expected: ${PROVIDERS.join(", ")}`,
      );
    }
  }

  return {
    strategy,
    providers: [...providers],
    sessionCookie: input.sessionCookie ?? "ionic_session",
    jwtTtlSeconds: input.jwtTtlSeconds ?? 900,
    redirectAllowlist: input.redirectAllowlist ? [...input.redirectAllowlist] : [],
    ...(input.secret !== undefined ? { secret: input.secret } : {}),
  };
}

export { PROVIDERS as AUTH_PROVIDERS, STRATEGIES as AUTH_STRATEGIES };
