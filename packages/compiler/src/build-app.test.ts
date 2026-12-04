import { describe, expect, it, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync, existsSync, readFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildApp } from "./build-app.js";
import { isOk } from "@ionicfw/shared";

const dirs: string[] = [];

afterEach(() => {
  for (const d of dirs.splice(0)) {
    rmSync(d, { recursive: true, force: true });
  }
});

describe("buildApp", () => {
  it("emits routes, server entry, and manifest", async () => {
    const root = mkdtempSync(join(tmpdir(), "ionic-build-"));
    const appDir = join(root, "app");
    mkdirSync(appDir, { recursive: true });
    dirs.push(root);

    writeFileSync(
      join(appDir, "index.ts"),
      `import { h } from "@ionicfw/runtime";
export const title = "Built";
export default function Page() {
  return h("main", null, "built-ok");
}
`,
      "utf8",
    );

    // Stub package so esbuild can leave @ionicfw/runtime external
    mkdirSync(join(root, "node_modules", "@ionicfw", "runtime"), {
      recursive: true,
    });

    const result = await buildApp({
      projectRoot: root,
      appDir,
      outDir: join(root, ".ionic", "dist"),
      routes: [{ path: "/", file: "index.ts", score: 100 }],
    });

    expect(isOk(result)).toBe(true);
    if (!isOk(result)) return;

    expect(existsSync(result.value.serverEntry)).toBe(true);
    expect(existsSync(result.value.manifestPath)).toBe(true);
    expect(existsSync(join(result.value.outDir, "routes", "index.js"))).toBe(true);
    const manifest = JSON.parse(readFileSync(result.value.manifestPath, "utf8")) as {
      status: string;
      routes: unknown[];
    };
    expect(manifest.status).toBe("ok");
    expect(manifest.routes).toHaveLength(1);
  });
});
