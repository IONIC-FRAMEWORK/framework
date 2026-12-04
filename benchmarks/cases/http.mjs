/**
 * HTTP — requests/second against the built hello-world production server
 * (same process, loopback, fixed concurrency). Measures framework overhead, not network.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { metric, skipped } from "../lib/runner.mjs";

const TOTAL = 3000;
const CONCURRENCY = 16;

/** @param {string} root */
export async function runHttp(root) {
  const example = join(root, "examples", "hello-world");
  const routes = join(example, ".ionic", "dist", "routes");
  const serverEntry = join(root, "packages/server/dist/index.js");
  if (!existsSync(routes) || !existsSync(serverEntry)) {
    return [skipped("http.pageRps", "pnpm build && (cd examples/hello-world && pnpm build)")];
  }
  const { createServer, createAppHandler } = await import(pathToFileURL(serverEntry).href);
  const handle = await createServer({
    port: 0,
    hostname: "127.0.0.1",
    fetch: createAppHandler({ appDir: routes, publicDir: join(example, ".ionic", "dist", "public") }),
  });

  /** @param {string} path */
  async function load(path) {
    for (let i = 0; i < 200; i++) await (await fetch(handle.url + path)).arrayBuffer(); // warm-up
    let next = 0;
    const start = performance.now();
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        while (next++ < TOTAL) await (await fetch(handle.url + path)).arrayBuffer();
      }),
    );
    return TOTAL / ((performance.now() - start) / 1000);
  }

  try {
    const page = await load("/");
    const api = await load("/api/notes");
    return [
      metric("http.pageRps", { value: Math.round(page), unit: "req/s", detail: `GET / SSR, c=${CONCURRENCY}, n=${TOTAL}` }),
      metric("http.apiRps", { value: Math.round(api), unit: "req/s", detail: `GET /api/notes JSON, c=${CONCURRENCY}, n=${TOTAL}` }),
    ];
  } finally {
    await handle.close();
  }
}
