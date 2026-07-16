/**
 * Benchmarks — route parsing & matching vs naive linear approaches.
 * Run: pnpm --filter @ionicfw/router bench
 */

import { performance } from "node:perf_hooks";
import { parseRoutesFromFiles } from "../dist/parse/file-path.js";
import { matchRoutes } from "../dist/match/matcher.js";
import { createRouter } from "../dist/navigation/router.js";
import { createMemoryHistory } from "../dist/history/history.js";

function makeFiles(n) {
  const files = ["page.tsx"];
  for (let i = 0; i < n; i++) {
    files.push(`section-${i}/page.tsx`);
    files.push(`section-${i}/item/[id].tsx`);
    files.push(`section-${i}/docs/[...slug].tsx`);
  }
  return files;
}

function naiveMatch(routes, pathname) {
  const parts = pathname.replace(/^\//, "").split("/").filter(Boolean);
  for (const r of routes) {
    const segs = r.path.replace(/^\//, "").split("/").filter(Boolean);
    let ok = true;
    let pi = 0;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.startsWith("*")) return r;
      if (s.startsWith(":")) {
        if (pi >= parts.length) {
          ok = false;
          break;
        }
        pi++;
        continue;
      }
      if (s !== parts[pi]) {
        ok = false;
        break;
      }
      pi++;
    }
    if (ok && pi === parts.length) return r;
  }
  return null;
}

function bench(label, fn, iterations) {
  for (let i = 0; i < Math.min(50, iterations); i++) fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const ms = performance.now() - start;
  const per = (ms / iterations) * 1000;
  console.log(
    `${label.padEnd(42)} ${ms.toFixed(2).padStart(8)} ms  ${per.toFixed(3)} µs/op`,
  );
  return ms;
}

async function benchAsync(label, fn, iterations) {
  for (let i = 0; i < Math.min(20, iterations); i++) await fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) await fn();
  const ms = performance.now() - start;
  const per = (ms / iterations) * 1000;
  console.log(
    `${label.padEnd(42)} ${ms.toFixed(2).padStart(8)} ms  ${per.toFixed(3)} µs/op`,
  );
  return ms;
}

const N = 200;
const files = makeFiles(N);
const routes = parseRoutesFromFiles(files);
const paths = [
  "/",
  "/section-0",
  "/section-50/item/abc",
  "/section-199/docs/a/b/c",
  "/missing-path",
];

console.log(`\n@ionicfw/router benchmarks (${routes.length} routes)\n`);

bench("parseRoutesFromFiles", () => parseRoutesFromFiles(files), 200);

const matchIonic = bench(
  "matchRoutes (ionic)",
  () => {
    for (const p of paths) matchRoutes(routes, p);
  },
  5000,
);

const matchNaive = bench(
  "naive string-split match",
  () => {
    for (const p of paths) naiveMatch(routes, p);
  },
  5000,
);

const router = createRouter({
  routes,
  history: createMemoryHistory("/"),
});

await benchAsync(
  "router.push await (memory)",
  async () => {
    await router.push(`/section-${Math.floor(Math.random() * N)}/item/x`);
  },
  500,
);

bench(
  "router.match (sync)",
  () => {
    for (const p of paths) router.match(p);
  },
  5000,
);

const speedup = matchNaive / matchIonic;
console.log(
  `\nMatch speedup vs naive: ${speedup.toFixed(1)}x  (lower µs/op is better)\n`,
);
console.log("Done.\n");
