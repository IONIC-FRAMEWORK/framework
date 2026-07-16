import { describe, expect, it } from "vitest";
import { IonicError } from "@ionicfw/shared";
import {
  AUTH_NOT_IMPLEMENTED_CODE,
  auth,
  createAuth,
  createAuthMiddleware,
  emailProvider,
  hasRole,
  hasPermission,
  requireAuth,
  resolveAuthConfig,
} from "./index.js";
import type { AuthUser } from "./types.js";

const adminUser: AuthUser = {
  id: "1",
  email: "a@example.com",
  roles: ["admin"],
  permissions: ["users:write"],
};

describe("resolveAuthConfig", () => {
  it("defaults to session strategy and email provider", () => {
    const cfg = resolveAuthConfig();
    expect(cfg.strategy).toBe("session");
    expect(cfg.providers).toContain("email");
    expect(cfg.sessionCookie).toBe("ionic_session");
  });
});

describe("rbac", () => {
  it("hasRole / hasPermission on fabricated user", () => {
    expect(hasRole(adminUser, "admin")).toBe(true);
    expect(hasRole(adminUser, "user")).toBe(false);
    expect(hasPermission(adminUser, "users:write")).toBe(true);
    expect(hasRole(null, "admin")).toBe(false);
  });
});

describe("createAuth / auth", () => {
  it("user() and session() return null", () => {
    const client = createAuth();
    expect(client.user()).toBeNull();
    expect(client.session()).toBeNull();
    expect(client.hasRole("admin")).toBe(false);
  });

  it("login throws", async () => {
    await expect(
      auth.login({ email: "a@b.c", password: "x" }),
    ).rejects.toMatchObject({ code: AUTH_NOT_IMPLEMENTED_CODE });
  });

  it("logout throws", async () => {
    await expect(auth.logout()).rejects.toMatchObject({
      code: AUTH_NOT_IMPLEMENTED_CODE,
    });
  });
});

describe("providers", () => {
  it("email authenticate throws", async () => {
    await expect(
      emailProvider.authenticate({ email: "a", password: "b" }),
    ).rejects.toMatchObject({ code: AUTH_NOT_IMPLEMENTED_CODE });
  });
});

describe("middleware", () => {
  it("createAuthMiddleware calls next", async () => {
    const mw = createAuthMiddleware(createAuth());
    const result = await mw(
      {
        method: "GET",
        url: "/",
        headers: new Headers(),
        params: {},
        query: {},
        async json() {
          return {};
        },
        async text() {
          return "";
        },
      },
      async () => ({ status: 200, body: "ok" }),
    );
    expect(result).toEqual({ status: 200, body: "ok" });
  });

  it("requireAuth throws", async () => {
    const mw = requireAuth();
    await expect(
      mw(
        {
          method: "GET",
          url: "/",
          headers: new Headers(),
          params: {},
          query: {},
          async json() {
            return {};
          },
          async text() {
            return "";
          },
        },
        async () => ({ status: 200 }),
      ),
    ).rejects.toBeInstanceOf(IonicError);
  });
});
