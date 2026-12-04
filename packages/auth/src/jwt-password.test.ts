import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createJwtIssuer, hashPassword, verifyPassword } from "./index.js";

const secret = "x".repeat(32);
const user = { id: "u1", email: "a@b.c", roles: ["admin"], permissions: ["read"] };

describe("jwt issuer", () => {
  it("signs and verifies access tokens", async () => {
    const j = createJwtIssuer({ secret });
    const pair = await j.sign(user);
    const p = await j.verify(pair.accessToken);
    expect(p).toMatchObject({ sub: "u1", email: "a@b.c", roles: ["admin"] });
  });

  it("rejects tampering, wrong secret, expiry, alg=none and token-type confusion", async () => {
    let t = 1000;
    const j = createJwtIssuer({ secret, accessTtlSeconds: 10, now: () => t });
    const { accessToken, refreshToken } = await j.sign(user);
    const [h, b, s] = accessToken.split(".");
    const evil = Buffer.from(JSON.stringify({ sub: "root", typ: "access", exp: 9e9 })).toString(
      "base64url",
    );
    expect(await j.verify(`${h}.${evil}.${s}`)).toBeNull();
    expect(
      await createJwtIssuer({ secret: "y".repeat(32), now: () => t }).verify(accessToken),
    ).toBeNull();
    const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString("base64url")}.${b}.`;
    expect(await j.verify(none)).toBeNull();
    expect(await j.verify(refreshToken!)).toBeNull(); // refresh token is not an access token
    t += 11;
    expect(await j.verify(accessToken)).toBeNull();
  });

  it("refreshes only from valid refresh tokens", async () => {
    const j = createJwtIssuer({ secret });
    const pair = await j.sign(user);
    const next = await j.refresh(pair.refreshToken!);
    expect(await j.verify(next.accessToken)).toMatchObject({ sub: "u1" });
    await expect(j.refresh(pair.accessToken)).rejects.toMatchObject({
      code: "IONIC_AUTH_INVALID_TOKEN",
    });
  });

  it("refuses weak secrets and garbage input", async () => {
    expect(() => createJwtIssuer({ secret: "short" })).toThrow(/32/);
    const j = createJwtIssuer({ secret });
    expect(await j.verify("not.a.jwt")).toBeNull();
    expect(await j.verify("")).toBeNull();
    // signature computed with a different header is rejected even if validly signed
    const hdr = Buffer.from('{"alg":"HS512","typ":"JWT"}').toString("base64url");
    const body = Buffer.from(JSON.stringify({ sub: "u", exp: 9e9 })).toString("base64url");
    const sig = createHmac("sha256", secret).update(`${hdr}.${body}`).digest("base64url");
    expect(await j.verify(`${hdr}.${body}.${sig}`)).toBeNull();
  });
});

describe("password hashing", () => {
  it("verifies correct and rejects wrong passwords; salts differ", async () => {
    const a = await hashPassword("hunter2");
    const b = await hashPassword("hunter2");
    expect(a).not.toBe(b);
    expect(await verifyPassword("hunter2", a)).toBe(true);
    expect(await verifyPassword("hunter3", a)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
});
