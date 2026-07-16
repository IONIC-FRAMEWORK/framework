/**
 * Human + JSON result formatting.
 */

import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SUITE } from "./types.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

/**
 * Pick a headline metric per category for the compact summary.
 * @param {import("./types.mjs").BenchMetric[]} metrics
 * @param {string} prefix
 */
function findHeadline(metrics, prefix) {
  return metrics.find(
    (m) => m.status === "ok" && m.name.toLowerCase().startsWith(prefix),
  );
}

function formatValue(m) {
  if (!m || m.status !== "ok") return m?.status === "skipped" ? "skipped" : "—";
  if (m.unit === "ms") return `${m.value.toFixed(2)} ms`;
  if (m.unit === "kB") return `${m.value.toFixed(1)} kB`;
  if (m.unit === "MB") return `${m.value.toFixed(1)} MB`;
  if (m.unit === "ops/s") return `${Math.round(m.value).toLocaleString()} ops/s`;
  if (m.unit === "B") return `${m.value} B`;
  return `${m.value} ${m.unit}`;
}

/**
 * @param {import("./types.mjs").BenchReport} report
 */
export function formatHuman(report) {
  const lines = [];
  lines.push("IONIC Framework benchmarks");
  lines.push(`Node ${report.node} · ${report.platform}`);
  lines.push("");

  const categories = [
    ["Runtime", "runtime"],
    ["Bundle", "bundle"],
    ["Memory", "memory"],
    ["SSR", "ssr"],
    ["Router", "router"],
    ["Signals", "signals"],
    ["Startup", "startup"],
    ["Build", "build"],
  ];

  for (const [label, prefix] of categories) {
    const m = findHeadline(report.metrics, prefix);
    lines.push(`${label}:`.padEnd(12) + formatValue(m));
  }

  lines.push("");
  lines.push("Details:");
  for (const m of report.metrics) {
    const status = m.status === "ok" ? "" : ` [${m.status}]`;
    const detail = m.detail ? ` — ${m.detail}` : "";
    const hint = m.hint && m.status !== "ok" ? ` (${m.hint})` : "";
    lines.push(
      `  ${m.name.padEnd(36)} ${formatValue(m)}${status}${detail}${hint}`,
    );
  }
  return lines.join("\n");
}

/**
 * @param {import("./types.mjs").BenchReport} report
 * @param {string} [outPath]
 */
export function writeJson(report, outPath) {
  const dir = join(ROOT, "results");
  mkdirSync(dir, { recursive: true });
  const path = outPath ?? join(dir, "latest.json");
  writeFileSync(path, JSON.stringify(report, null, 2), "utf8");
  return path;
}

/**
 * @param {import("./types.mjs").BenchReport} current
 * @param {string} comparePath
 */
export function formatCompare(current, comparePath) {
  if (!existsSync(comparePath)) {
    return `Compare file not found: ${comparePath}`;
  }
  /** @type {import("./types.mjs").BenchReport} */
  const prior = JSON.parse(readFileSync(comparePath, "utf8"));
  const lines = [`Comparison vs ${comparePath}`, ""];
  for (const m of current.metrics) {
    if (m.status !== "ok") continue;
    const old = prior.metrics?.find((p) => p.name === m.name && p.status === "ok");
    if (!old) {
      lines.push(`  ${m.name}: ${formatValue(m)} (new)`);
      continue;
    }
    const delta = m.value - old.value;
    const pct = old.value !== 0 ? (delta / old.value) * 100 : 0;
    const sign = delta > 0 ? "+" : "";
    lines.push(
      `  ${m.name}: ${formatValue(m)} (${sign}${delta.toFixed(2)} ${m.unit}, ${sign}${pct.toFixed(1)}%)`,
    );
  }
  return lines.join("\n");
}

export function createReport(metrics, cwd) {
  return {
    suite: SUITE,
    timestamp: new Date().toISOString(),
    node: process.version,
    platform: `${process.platform}-${process.arch}`,
    cwd,
    metrics,
  };
}
