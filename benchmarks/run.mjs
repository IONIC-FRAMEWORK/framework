#!/usr/bin/env node
/**
 * IONIC Framework benchmark runner.
 * Usage: node benchmarks/run.mjs [--json] [--case=name] [--compare=path] [--skip-build]
 */

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createReport, formatCompare, formatHuman, writeJson } from "./lib/format.mjs";
import { runStartup } from "./cases/startup.mjs";
import { runBuild } from "./cases/build.mjs";
import { runBundle } from "./cases/bundle.mjs";
import { runRuntime } from "./cases/runtime.mjs";
import { runMemory } from "./cases/memory.mjs";
import { runSsr } from "./cases/ssr.mjs";
import { runRouter } from "./cases/router.mjs";
import { runSignals } from "./cases/signals.mjs";
import { runHttp } from "./cases/http.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const CASES = {
  startup: runStartup,
  build: runBuild,
  bundle: runBundle,
  runtime: runRuntime,
  memory: runMemory,
  ssr: runSsr,
  router: runRouter,
  signals: runSignals,
  http: runHttp,
};

function parseArgs(argv) {
  /** @type {{ json: boolean; case: string | null; compare: string | null; skipBuild: boolean }} */
  const opts = { json: false, case: null, compare: null, skipBuild: false };
  for (const a of argv) {
    if (a === "--json") opts.json = true;
    else if (a === "--skip-build") opts.skipBuild = true;
    else if (a.startsWith("--case=")) opts.case = a.slice("--case=".length);
    else if (a.startsWith("--compare=")) opts.compare = a.slice("--compare=".length);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const names = opts.case
    ? [opts.case]
    : Object.keys(CASES).filter((n) => !(opts.skipBuild && n === "build"));

  /** @type {import("./lib/types.mjs").BenchMetric[]} */
  const metrics = [];

  for (const name of names) {
    const fn = CASES[name];
    if (!fn) {
      console.error(`Unknown case: ${name}`);
      console.error(`Available: ${Object.keys(CASES).join(", ")}`);
      process.exit(1);
    }
    try {
      const part = await fn(ROOT);
      metrics.push(...part);
    } catch (err) {
      metrics.push({
        name: `${name}.error`,
        metric: name,
        value: 0,
        unit: "n/a",
        status: "error",
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const report = createReport(metrics, ROOT);
  console.log(formatHuman(report));

  if (opts.compare) {
    console.log("");
    console.log(formatCompare(report, opts.compare));
  }

  if (opts.json) {
    const path = writeJson(report);
    console.log("");
    console.log(`Wrote ${path}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
