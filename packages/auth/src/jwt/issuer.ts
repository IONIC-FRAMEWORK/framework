/**
 * HS256 JWT issuer on node:crypto (no dependencies).
 *
 * - secret must be >= 32 characters
 * - verify() pins alg=HS256 (rejects "none"/others), checks signature in constant time and `exp`
 * - refresh tokens carry typ=refresh and cannot be used as access tokens (and vice versa)
 * Refresh-token *rotation/revocation* needs a server-side store and is NOT implemented here.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { IonicError } from "@ionicfw/shared";
import type { AuthUser } from "../types.js";
import type { JwtPayload, TokenPair } from "./types.js";

export interface JwtIssuer {
  sign(user: AuthUser): Promise<TokenPair>;
  verify(token: string): Promise<JwtPayload | null>;
  refresh(refreshToken: string): Promise<TokenPair>;
}

export interface JwtIssuerOptions {
  readonly secret: string;
  readonly accessTtlSeconds?: number;
  readonly refreshTtlSeconds?: number;
  /** Injectable clock (seconds since epoch) for tests. */
  readonly now?: () => number;
}

const b64u = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const HEADER = b64u(JSON.stringify({ alg: "HS256", typ: "JWT" }));

export function createJwtIssuer(options: JwtIssuerOptions): JwtIssuer {
  if (typeof options.secret !== "string" || options.secret.length < 32) {
    throw new IonicError("IONIC_AUTH_WEAK_SECRET", "JWT secret must be at least 32 characters.");
  }
  const accessTtl = options.accessTtlSeconds ?? 900;
  const refreshTtl = options.refreshTtlSeconds ?? 60 * 60 * 24 * 7;
  const now = options.now ?? (() => Math.floor(Date.now() / 1000));

  const mac = (data: string) => createHmac("sha256", options.secret).update(data).digest();

  const encode = (payload: Record<string, unknown>) => {
    const body = `${HEADER}.${b64u(JSON.stringify(payload))}`;
    return `${body}.${b64u(mac(body))}`;
  };

  const decode = (token: string, typ: "access" | "refresh"): JwtPayload | null => {
    const parts = typeof token === "string" ? token.split(".") : [];
    if (parts.length !== 3 || parts[0] !== HEADER) return null; // pins alg + typ
    const expected = mac(`${parts[0]}.${parts[1]}`);
    const given = Buffer.from(parts[2]!, "base64url");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    let payload: JwtPayload & { typ?: string };
    try {
      payload = JSON.parse(Buffer.from(parts[1]!, "base64url").toString("utf8"));
    } catch {
      return null;
    }
    if (typeof payload.sub !== "string" || typeof payload.exp !== "number" || payload.exp <= now())
      return null;
    if ((payload.typ ?? "access") !== typ) return null;
    return payload;
  };

  const issue = (user: AuthUser): TokenPair => {
    const iat = now();
    const claims = {
      sub: user.id,
      ...(user.email ? { email: user.email } : {}),
      roles: user.roles,
      permissions: user.permissions,
    };
    return {
      accessToken: encode({ ...claims, typ: "access", iat, exp: iat + accessTtl }),
      refreshToken: encode({ ...claims, typ: "refresh", iat, exp: iat + refreshTtl }),
      expiresIn: accessTtl,
    };
  };

  return {
    async sign(user) {
      return issue(user);
    },
    async verify(token) {
      return decode(token, "access");
    },
    async refresh(refreshToken) {
      const p = decode(refreshToken, "refresh");
      if (!p) throw new IonicError("IONIC_AUTH_INVALID_TOKEN", "Invalid or expired refresh token.");
      return issue({
        id: p.sub,
        ...(typeof p.email === "string" ? { email: p.email } : {}),
        roles: (p.roles as string[] | undefined) ?? [],
        permissions: (p.permissions as string[] | undefined) ?? [],
      });
    },
  };
}

/** @deprecated Kept for API compatibility: returns a real issuer when a valid secret is given, else a throwing stub. */
export function createJwtIssuerStub(secret?: string): JwtIssuer {
  if (secret && secret.length >= 32) return createJwtIssuer({ secret });
  const fail = (): never => {
    throw new IonicError(
      "IONIC_AUTH_WEAK_SECRET",
      "Configure a JWT secret of at least 32 characters.",
    );
  };
  return { sign: async () => fail(), verify: async () => fail(), refresh: async () => fail() };
}
