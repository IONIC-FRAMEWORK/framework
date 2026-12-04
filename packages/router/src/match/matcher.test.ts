import { describe, expect, it } from "vitest";
import { parseRoutesFromFiles } from "../parse/file-path.js";
import { matchRoutes, splitPathname } from "./matcher.js";

describe("splitPathname", () => {
  it("splits and strips query/hash", () => {
    expect(splitPathname("/")).toEqual([]);
    expect(splitPathname("/users/42?x=1#h")).toEqual(["users", "42"]);
  });
});

describe("matchRoutes", () => {
  const routes = parseRoutesFromFiles([
    "page.tsx",
    "about.tsx",
    "users/new.tsx",
    "users/[id].tsx",
    "docs/[...slug].tsx",
    "blog/[[...slug]].tsx",
    "(marketing)/pricing.tsx",
  ]);

  it("matches static routes", () => {
    expect(matchRoutes(routes, "/")?.route.path).toBe("/");
    expect(matchRoutes(routes, "/about")?.route.path).toBe("/about");
    expect(matchRoutes(routes, "/pricing")?.route.path).toBe("/pricing");
  });

  it("matches dynamic params with decode", () => {
    const m = matchRoutes(routes, "/users/hello%20world");
    expect(m?.route.path).toBe("/users/:id");
    expect(m?.params).toEqual({ id: "hello world" });
  });

  it("prefers static users/new over users/:id", () => {
    expect(matchRoutes(routes, "/users/new")?.route.path).toBe("/users/new");
  });

  it("matches catch-all", () => {
    const m = matchRoutes(routes, "/docs/a/b/c");
    expect(m?.route.path).toBe("/docs/*slug");
    expect(m?.params.slug).toEqual(["a", "b", "c"]);
  });

  it("matches optional catch-all empty and filled", () => {
    expect(matchRoutes(routes, "/blog")?.params.slug).toEqual([]);
    expect(matchRoutes(routes, "/blog/2024/post")?.params.slug).toEqual(["2024", "post"]);
  });

  it("returns null for unknown paths", () => {
    expect(matchRoutes(routes, "/missing")).toBeNull();
  });

  it("does not match incomplete dynamic", () => {
    expect(matchRoutes(routes, "/users")).toBeNull();
  });
});

describe("splitPathname ReDoS regression", () => {
  it("handles long slash runs in linear time with identical results", () => {
    expect(splitPathname("//a///b//")).toEqual(["a", "b"]);
    const evil = "/" + "/".repeat(16000) + "x";
    const t = performance.now();
    expect(splitPathname(evil)).toEqual(["x"]);
    expect(performance.now() - t).toBeLessThan(20);
  });
});
