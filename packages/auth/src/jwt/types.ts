/**
 * JWT claim / token pair types.
 */

export interface JwtPayload {
  readonly sub: string;
  readonly email?: string;
  readonly roles?: readonly string[];
  readonly permissions?: readonly string[];
  readonly iat?: number;
  readonly exp?: number;
  readonly [claim: string]: unknown;
}

export interface TokenPair {
  readonly accessToken: string;
  readonly refreshToken?: string;
  readonly expiresIn: number;
}
