/**
 * JWT issuer contract — no jose/jsonwebtoken dependency yet.
 * TODO(Phase 9): short-lived access tokens + refresh rotation.
 */

import { authNotImplemented } from "../errors.js";
import type { AuthUser } from "../types.js";
import type { JwtPayload, TokenPair } from "./types.js";

export interface JwtIssuer {
  sign(user: AuthUser): Promise<TokenPair>;
  verify(token: string): Promise<JwtPayload | null>;
  refresh(refreshToken: string): Promise<TokenPair>;
}

export function createJwtIssuerStub(_secret?: string): JwtIssuer {
  return {
    async sign(_user: AuthUser) {
      authNotImplemented("jwt.JwtIssuer.sign");
    },
    async verify(_token: string) {
      authNotImplemented("jwt.JwtIssuer.verify");
    },
    async refresh(_refreshToken: string) {
      authNotImplemented("jwt.JwtIssuer.refresh");
    },
  };
}
