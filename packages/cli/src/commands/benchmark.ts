import { createDiagnostic } from "@ionicfw/shared";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import type { CommandDefinition, CliResult } from "../core/types.js";

/**
 * Walk up from cwd until pnpm-workspace.yaml is found (monorepo root).
 */
function findMonorepoRoot(start: string): string | null {
  let dir = start;
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export const benchmarkCommand: CommandDefinition = {
  name: "benchmark",
  description: "Run framework performance benchmarks",
  usage: "ionic benchmark [--json] [--case=<name>] [--compare=<path>] [--skip-build]",
  async run(ctx): Promise<CliResult> {
    const root = findMonorepoRoot(ctx.cwd);
    if (!root) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BENCH01",
          severity: "error",
          message: "Could not find monorepo root (pnpm-workspace.yaml)",
          hint: "Run `ionic benchmark` from the IONIC Framework repository, or use `pnpm bench`.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const script = join(root, "benchmarks", "run.mjs");
    if (!existsSync(script)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BENCH02",
          severity: "error",
          message: `Benchmark harness missing: ${script}`,
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    // Forward args after `benchmark` (and after `--` if present)
    const forwarded = [...ctx.positional];
    for (const [key, value] of Object.entries(ctx.flags)) {
      if (
        key === "help" ||
        key === "version" ||
        key === "cwd" ||
        key === "verbose" ||
        key === "yes" ||
        key === "quiet"
      ) {
        continue;
      }
      if (value === true) forwarded.push(`--${key}`);
      else if (typeof value === "string") forwarded.push(`--${key}=${value}`);
    }

    ctx.logger.info(`Running benchmarks from ${root}…`);

    const exitCode = await new Promise<number>((resolve) => {
      const child = spawn(process.execPath, [script, ...forwarded], {
        cwd: root,
        stdio: "inherit",
        env: process.env,
      });
      child.on("error", (err) => {
        ctx.logger.error(err.message);
        resolve(1);
      });
      child.on("close", (code) => resolve(code === null ? 1 : code));
    });

    return {
      exitCode: exitCode === 0 ? 0 : 1,
      diagnostics: ctx.diagnostics,
    };
  },
};
