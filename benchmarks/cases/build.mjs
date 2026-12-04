/**
 * Timed package builds (honest wall clock — turbo cache may help).
 */

import { execFileSync } from "node:child_process";
import { metric } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runBuild(root) {
  const filters = [
    "@ionicfw/signals",
    "@ionicfw/runtime",
    "@ionicfw/router",
    "@ionicfw/server",
  ];
  const args = filters.flatMap((f) => ["--filter", f]).concat(["build"]);
  const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
  const start = performance.now();
  try {
    execFileSync(pnpm, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32", // .cmd shims need a shell on Windows (Node >= 20.12)
    });
  } catch (err) {
    const ms = performance.now() - start;
    const stderr =
      err && typeof err === "object" && "stderr" in err
        ? String(/** @type {{ stderr?: string }} */ (err).stderr ?? "")
        : "";
    return [
      metric("build.packages", {
        value: ms,
        unit: "ms",
        status: "error",
        detail: stderr.slice(0, 200) || "build failed",
      }),
    ];
  }
  const ms = performance.now() - start;

  return [
    metric("build.packages", {
      value: ms,
      unit: "ms",
      detail: `pnpm ${filters.join(" ")} build (may use turbo cache)`,
    }),
  ];
}
