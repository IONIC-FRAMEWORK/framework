import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { request as httpRequest } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { h } from "@ionicfw/runtime";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createAppHandler,
  createServer,
  createPayload,
  renderPage,
  renderPayloadScript,
  resolveStaticFile,
  stripNonSerializable,
} from "./index.js";

describe("SSR renderer XSS regressions", () => {
  it("drops injected attribute names and javascript: URLs", async () => {
    const props = { 'x onerror="alert(1)"': "1", href: "javascript:alert(1)" } as Record<
      string,
      string
    >;
    const { html } = await renderPage(() => h("a", props, "x"), { partialHydration: false });
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("javascript:");
  });
});

describe("payload serialization", () => {
  it("keeps __proto__ keys as data and never changes the prototype", () => {
    const data = JSON.parse('{"__proto__":{"polluted":true},"a":1}');
    const out = stripNonSerializable(data) as Record<string, unknown>;
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
    expect((out as { polluted?: boolean }).polluted).toBeUndefined();
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });

  it("is stateless across calls and escapes </script>", () => {
    const payload = createPayload({ s: "</script><script>alert(1)</script>" });
    const a = renderPayloadScript(payload);
    const b = renderPayloadScript(payload); // a /g regex would flip-flop here
    expect(a).toBe(b);
    expect(a).not.toMatch(/<\/script><script>/);
  });
});

describe("HTTP hardening", () => {
  let base = "";
  let close: () => Promise<void>;
  beforeAll(async () => {
    const handle = await createServer({
      port: 0,
      hostname: "127.0.0.1",
      maxBodyBytes: 1024,
      fetch: async (req) => {
        const url = new URL(req.url);
        if (url.pathname === "/boom") throw new Error("secret-internal-detail");
        if (url.pathname === "/big") return new Response("x".repeat(5 * 1024 * 1024));
        return new Response(String((await req.text()).length));
      },
    });
    base = handle.url.replace("localhost", "127.0.0.1");
    close = handle.close;
  });
  afterAll(() => close());

  it("does not leak error details in 500 responses", async () => {
    const res = await fetch(`${base}/boom`);
    expect(res.status).toBe(500);
    expect(await res.text()).toBe("Internal Server Error");
  });

  it("rejects bodies over the limit (declared and streamed)", async () => {
    const declared = await fetch(`${base}/`, { method: "POST", body: "x".repeat(2048) });
    expect(declared.status).toBe(413);
    // chunked: no content-length, limit enforced while streaming
    const status = await new Promise<number>((resolve, reject) => {
      const u = new URL(base);
      const req = httpRequest(
        {
          host: u.hostname,
          port: u.port,
          method: "POST",
          path: "/",
          headers: { "transfer-encoding": "chunked" },
        },
        (res) => resolve(res.statusCode ?? 0),
      );
      req.on("error", reject);
      req.write("x".repeat(800));
      req.end("y".repeat(800));
    });
    expect(status).toBe(413);
    const ok = await fetch(`${base}/`, { method: "POST", body: "x".repeat(100) });
    expect(await ok.text()).toBe("100");
  });

  it("streams large responses intact", async () => {
    const res = await fetch(`${base}/big`);
    expect((await res.text()).length).toBe(5 * 1024 * 1024);
  });
});

describe("app handler: CSRF and static files", () => {
  let dir: string;
  let handler: (r: Request) => Promise<Response>;
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "ionic-sec-"));
    mkdirSync(join(dir, "app", "api"), { recursive: true });
    mkdirSync(join(dir, "public"));
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    writeFileSync(
      join(dir, "app", "api", "route.js"),
      "export function POST(){ return { ok: true }; }\n",
    );
    writeFileSync(join(dir, "public", "a.txt"), "public");
    writeFileSync(join(dir, "secret.txt"), "secret");
    try {
      symlinkSync(join(dir, "secret.txt"), join(dir, "public", "link.txt"));
    } catch {
      /* symlinks may need privileges on Windows; that case is skipped below */
    }
    handler = createAppHandler({
      appDir: join(dir, "app"),
      publicDir: join(dir, "public"),
    });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const post = (headers: Record<string, string>) =>
    handler(new Request("http://app.test/api", { method: "POST", headers }));

  it("blocks cross-site state-changing requests", async () => {
    expect((await post({ origin: "https://evil.test" })).status).toBe(403);
    expect((await post({ "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await post({ origin: "null" })).status).toBe(403);
  });

  it("allows same-origin and non-browser requests", async () => {
    expect((await post({ origin: "http://app.test" })).status).toBe(200);
    expect((await post({})).status).toBe(200);
  });

  it("serves public files but not symlinks pointing outside public/", async () => {
    expect(resolveStaticFile(join(dir, "public"), "/a.txt")).not.toBeNull();
    expect(resolveStaticFile(join(dir, "public"), "/link.txt")).toBeNull();
    expect(resolveStaticFile(join(dir, "public"), "/../secret.txt")).toBeNull();
    expect(resolveStaticFile(join(dir, "public"), "/%2e%2e/secret.txt")).toBeNull();
  });
});
