import { randomBytes } from "node:crypto";
import { createJwtIssuer, hashPassword, verifyPassword } from "@ionicfw/auth";

/**
 * Demo auth: one user. Set IONIC_AUTH_SECRET (>= 32 chars) in production; without it a
 * random per-process secret is used (tokens stop working after a restart — never a fixed default).
 */
const secret = process.env["IONIC_AUTH_SECRET"] ?? randomBytes(32).toString("hex");
export const jwt = createJwtIssuer({ secret, accessTtlSeconds: 15 * 60 });

const DEMO_USER = process.env["DEMO_USER"] ?? "demo";
let demoHash: Promise<string> | null = null;
const getDemoHash = () =>
  (demoHash ??= hashPassword(process.env["DEMO_PASSWORD"] ?? "demo-password"));

export async function login(username: unknown, password: unknown): Promise<string | null> {
  if (typeof username !== "string" || typeof password !== "string" || password.length > 1024)
    return null;
  const hash = await getDemoHash(); // always hash-compare, even for unknown users (timing)
  const ok = (await verifyPassword(password, hash)) && username === DEMO_USER;
  if (!ok) return null;
  return (await jwt.sign({ id: DEMO_USER, roles: ["writer"], permissions: ["notes:create"] }))
    .accessToken;
}

/** Returns the authenticated user id from `Authorization: Bearer <jwt>`, or null. */
export async function requireUser(request: Request): Promise<string | null> {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer ([A-Za-z0-9_.-]+)$/.exec(header);
  if (!match) return null;
  const claims = await jwt.verify(match[1]!);
  return claims && claims.permissions?.includes("notes:create") ? claims.sub : null;
}
