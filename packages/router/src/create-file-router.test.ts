import { describe, expect, it } from "vitest";
import { createFileRouter, createLegacyRouter } from "./create-file-router.js";
import { parseRoutesFromFiles } from "./parse/file-path.js";
import { createMemoryHistory } from "./history/history.js";

describe("createFileRouter", () => {
  it("zero-config from file list", async () => {
    const router = createFileRouter({
      files: ["page.tsx", "about.tsx", "users/[id].tsx"],
      history: createMemoryHistory("/"),
    });
    await router.push("/users/7");
    expect(router.params()).toEqual({ id: "7" });
    expect(router.current().match?.route.file).toBe("users/[id].tsx");
  });
});

describe("createLegacyRouter", () => {
  it("exposes Phase 1 match/list API", () => {
    const routes = parseRoutesFromFiles(["about.tsx"]);
    const r = createLegacyRouter(routes);
    expect(r.match("/about")?.path).toBe("/about");
    expect(r.list()).toHaveLength(1);
  });
});
