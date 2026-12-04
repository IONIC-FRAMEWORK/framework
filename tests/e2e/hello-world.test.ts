/**
 * End-to-end: build the example with the real CLI, boot the production server
 * as a child process, and assert on real HTTP responses. Also exercises the
 * dev (jiti) request handler in-process.
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = resolve(fileURLToPath(import.meta.url), "..", "..", "..");
const example = join(root, "examples", "hello-world");
const cli = join(root, "packages", "cli", "dist", "bin", "ionic.js");

function startProd(): Promise<{ child: ChildProcess; base: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(example, ".ionic", "dist", "server.mjs")], {
      cwd: example,
      env: { ...process.env, PORT: "0", HOST: "127.0.0.1" },
    });
    let out = "";
    const timer = setTimeout(() => reject(new Error(`server did not start:\n${out}`)), 20_000);
    child.stdout.on("data", (d: Buffer) => {
      out += d.toString();
      const m = /listening on (http:\/\/[^\s]+)/.exec(out);
      if (m) {
        clearTimeout(timer);
        resolve({ child, base: m[1]! });
      }
    });
    child.stderr.on("data", (d: Buffer) => (out += d.toString()));
    child.on("exit", (code) => reject(new Error(`server exited ${code}:\n${out}`)));
  });
}

describe("hello-world production build", () => {
  let child: ChildProcess;
  let base = "";

  beforeAll(async () => {
    const build = spawnSync(process.execPath, [cli, "build"], { cwd: example, encoding: "utf8" });
    expect(build.status, build.stdout + build.stderr).toBe(0);
    ({ child, base } = await startProd());
  });
  afterAll(() => {
    child?.removeAllListeners("exit");
    child?.kill();
  });

  it("server-renders the home page inside the layout", async () => {
    const res = await fetch(`${base}/`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    const html = await res.text();
    expect(html).toContain("<title>Hello IONIC</title>");
    expect(html).toContain("<h1");
    expect(html).toContain("Hello IONIC");
    expect(html).toContain('class="shell"'); // layout applied
  });

  it("passes dynamic params to pages", async () => {
    const html = await (await fetch(`${base}/notes/2`)).text();
    expect(html).toContain("Routing");
    expect(await (await fetch(`${base}/notes/abc`)).text()).toContain("Note not found");
    const missing = await (await fetch(`${base}/notes/999`)).text();
    expect(missing).toContain("Note not found");
  });

  it("serves the SQLite-backed JSON API", async () => {
    const list = await fetch(`${base}/api/notes`);
    expect(list.status).toBe(200);
    expect(((await list.json()) as unknown[]).length).toBe(2);
    expect((await fetch(`${base}/api/notes`, { method: "DELETE" })).status).toBe(405);
  });

  it("requires a valid JWT to write, and rejects bad credentials", async () => {
    const anon = await fetch(`${base}/api/notes`, {
      method: "POST",
      body: JSON.stringify({ title: "x" }),
    });
    expect(anon.status).toBe(401);
    const forged = await fetch(`${base}/api/notes`, {
      method: "POST",
      headers: { authorization: "Bearer eyJhbGciOiJub25lIn0.eyJzdWIiOiJkZW1vIn0." },
      body: JSON.stringify({ title: "x" }),
    });
    expect(forged.status).toBe(401);
    const bad = await fetch(`${base}/api/login`, {
      method: "POST",
      body: JSON.stringify({ username: "demo", password: "nope" }),
    });
    expect(bad.status).toBe(401);
  });

  it("login → create note → page renders it from SQLite, HTML-escaped", async () => {
    const login = await fetch(`${base}/api/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "demo", password: "demo-password" }),
    });
    expect(login.status).toBe(200);
    const { accessToken } = (await login.json()) as { accessToken: string };
    const created = await fetch(`${base}/api/notes`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ title: "<img src=x onerror=alert(1)>", body: "from e2e" }),
    });
    expect(created.status).toBe(201);
    const note = (await created.json()) as { id: number; author: string };
    expect(note.author).toBe("demo");
    const html = await (await fetch(`${base}/notes/${note.id}`)).text();
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img src=x");
    expect(await (await fetch(`${base}/notes`)).text()).toContain("&lt;img");

    const badInput = await fetch(`${base}/api/notes`, {
      method: "POST",
      headers: { authorization: `Bearer ${accessToken}` },
      body: "not json",
    });
    expect(badInput.status).toBe(400);
  });

  it("blocks cross-site POSTs (CSRF) and oversized bodies", async () => {
    const csrf = await fetch(`${base}/api/login`, {
      method: "POST",
      headers: { origin: "https://evil.example" },
      body: JSON.stringify({ username: "demo", password: "demo-password" }),
    });
    expect(csrf.status).toBe(403);
    const big = await fetch(`${base}/api/login`, {
      method: "POST",
      body: "x".repeat(2 * 1024 * 1024),
    });
    expect(big.status).toBe(413);
  });

  it("serves public/ files and blocks path traversal", async () => {
    const robots = await fetch(`${base}/robots.txt`);
    expect(robots.status).toBe(200);
    expect(await robots.text()).toContain("User-agent");
    for (const bad of ["/..%2f..%2fpackage.json", "/%2e%2e/package.json", "/..%5cpackage.json"]) {
      const res = await fetch(`${base}${bad}`);
      expect(res.status, bad).not.toBe(200);
    }
  });

  it("returns 404 for unknown routes and 404 (not 500) for malformed URLs", async () => {
    expect((await fetch(`${base}/nope`)).status).toBe(404);
    expect((await fetch(`${base}/notes/%E0%A4%A`)).status).toBe(404);
  });

  it("does not expose the route source or error details", async () => {
    expect((await fetch(`${base}/routes/index.js`)).status).toBe(404);
  });
});

describe("hello-world dev handler (TypeScript sources via jiti)", () => {
  it("renders pages and API routes straight from app/", () => {
    const script = `
      import { createAppHandler } from ${JSON.stringify(pathToFileURL(join(root, "packages", "server", "dist", "index.js")).href)};
      const handler = createAppHandler({ appDir: ${JSON.stringify(join(example, "app"))}, publicDir: ${JSON.stringify(join(example, "public"))}, dev: true });
      const page = await handler(new Request("http://x/notes/1"));
      const api = await handler(new Request("http://x/api/notes"));
      console.log("RESULT:" + JSON.stringify({ page: page.status, html: await page.text(), api: api.status }));
    `;
    const run = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      cwd: example,
      encoding: "utf8",
    });
    expect(run.status, run.stderr).toBe(0);
    const out = JSON.parse(run.stdout.slice(run.stdout.indexOf("RESULT:") + 7)) as {
      page: number;
      html: string;
      api: number;
    };
    expect(out.page).toBe(200);
    expect(out.html).toContain("Welcome");
    expect(out.api).toBe(200);
  });
});
