import { describe, expect, it } from "vitest";
import {
  createRouteRecord,
  filePathToRoute,
  parseRoutesFromFiles,
  parseSegmentToken,
  resolveLayouts,
  scoreRoute,
} from "./file-path.js";

describe("parseSegmentToken", () => {
  it("parses static, dynamic, catch-all, optional catch-all", () => {
    expect(parseSegmentToken("users")).toEqual({ kind: "static", value: "users" });
    expect(parseSegmentToken("[id]")).toEqual({ kind: "dynamic", value: "id" });
    expect(parseSegmentToken("[...slug]")).toEqual({
      kind: "catchAll",
      value: "slug",
    });
    expect(parseSegmentToken("[[...slug]]")).toEqual({
      kind: "optionalCatchAll",
      value: "slug",
    });
  });

  it("returns null for route groups", () => {
    expect(parseSegmentToken("(marketing)")).toBeNull();
  });
});

describe("filePathToRoute", () => {
  it("maps page.tsx to /", () => {
    expect(filePathToRoute("page.tsx")?.path).toBe("/");
  });

  it("maps about.tsx to /about", () => {
    expect(filePathToRoute("about.tsx")?.path).toBe("/about");
  });

  it("maps dashboard/users.tsx to /dashboard/users", () => {
    expect(filePathToRoute("dashboard/users.tsx")?.path).toBe("/dashboard/users");
  });

  it("maps users/[id].tsx to /users/:id", () => {
    const r = filePathToRoute("users/[id].tsx");
    expect(r?.path).toBe("/users/:id");
    expect(r?.segments).toEqual([
      { kind: "static", value: "users" },
      { kind: "dynamic", value: "id" },
    ]);
  });

  it("strips route groups from the URL", () => {
    const r = filePathToRoute("(marketing)/about.tsx");
    expect(r?.path).toBe("/about");
    expect(r?.groups).toEqual(["marketing"]);
  });

  it("maps nested page.tsx", () => {
    expect(filePathToRoute("dashboard/page.tsx")?.path).toBe("/dashboard");
  });

  it("maps catch-all and optional catch-all", () => {
    expect(filePathToRoute("docs/[...slug].tsx")?.path).toBe("/docs/*slug");
    expect(filePathToRoute("docs/[[...slug]].tsx")?.path).toBe("/docs/*slug?");
  });

  it("ignores layout and middleware files", () => {
    expect(filePathToRoute("layout.tsx")).toBeNull();
    expect(filePathToRoute("middleware.ts")).toBeNull();
    expect(filePathToRoute("users/layout.tsx")).toBeNull();
  });

  it("ignores private _folders and _files", () => {
    expect(filePathToRoute("_lib/utils.ts")).toBeNull();
    expect(filePathToRoute("dashboard/_hidden.tsx")).toBeNull();
  });
});

describe("resolveLayouts", () => {
  it("walks ancestor layouts including route groups", () => {
    const files = [
      "layout.tsx",
      "(app)/layout.tsx",
      "(app)/dashboard/layout.tsx",
      "(app)/dashboard/users.tsx",
    ];
    expect(resolveLayouts("(app)/dashboard/users.tsx", files)).toEqual([
      "layout.tsx",
      "(app)/layout.tsx",
      "(app)/dashboard/layout.tsx",
    ]);
  });
});

describe("parseRoutesFromFiles", () => {
  it("builds sorted routes from the example tree", () => {
    const routes = parseRoutesFromFiles([
      "page.tsx",
      "about.tsx",
      "dashboard/users.tsx",
      "users/[id].tsx",
      "layout.tsx",
    ]);
    const paths = routes.map((r) => r.path);
    expect(paths).toEqual(
      expect.arrayContaining(["/", "/about", "/dashboard/users", "/users/:id"]),
    );
    expect(routes.every((r) => !r.file.includes("layout"))).toBe(true);
  });

  it("attaches lazy loaders by file key", () => {
    const loader = async () => ({ default: "Users" });
    const routes = parseRoutesFromFiles(["users/[id].tsx"], {
      lazyLoaders: { "users/[id].tsx": loader },
    });
    expect(routes[0]?.lazy).toBe(loader);
  });

  it("prefers static over dynamic when scoring", () => {
    const a = createRouteRecord("users/new.tsx", ["users/new.tsx", "users/[id].tsx"])!;
    const b = createRouteRecord("users/[id].tsx", ["users/new.tsx", "users/[id].tsx"])!;
    expect(scoreRoute(a.segments)).toBeGreaterThan(scoreRoute(b.segments));
  });
});
