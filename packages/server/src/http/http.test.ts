import { describe, expect, it, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { h } from "@ionicfw/runtime";
import { createAppHandler, createServer } from "../index.js";

const dirs: string[] = [];

afterEach(() => {
  for (const d of dirs.splice(0)) {
    rmSync(d, { recursive: true, force: true });
  }
});

describe("createServer + createAppHandler", () => {
  it("serves matched route as HTML on /", async () => {
    const root = mkdtempSync(join(tmpdir(), "ionic-http-"));
    const appDir = join(root, "app");
    mkdirSync(appDir, { recursive: true });
    dirs.push(root);

    writeFileSync(join(appDir, "index.ts"), `export default function Page() {}\n`, "utf8");

    const fetchHandler = createAppHandler({
      appDir,
      importPage: async () => ({
        default: () => h("main", null, "Welcome to IONIC Framework"),
        // title is read via cast in handler
        ...({ title: "Hello" } as object),
      }),
    });

    const handle = await createServer({
      port: 0,
      hostname: "127.0.0.1",
      fetch: fetchHandler,
    });

    try {
      const res = await globalThis.fetch(`${handle.url}/`);
      const html = await res.text();
      expect(res.status).toBe(200);
      expect(html).toContain("Welcome to IONIC Framework");
      expect(html).toContain("<title>Hello</title>");
    } finally {
      await handle.close();
    }
  });
});
