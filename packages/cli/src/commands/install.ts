import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";

function detectPm(cwd: string): { cmd: string; args: string[] } {
  const extra: string[] = [];
  if (existsSync(join(cwd, "yarn.lock"))) {
    return {
      cmd: "yarn",
      args: ["install", ...extra],
    };
  }
  if (existsSync(join(cwd, "package-lock.json")) && !existsSync(join(cwd, "pnpm-lock.yaml"))) {
    return {
      cmd: "npm",
      args: ["install", ...extra],
    };
  }
  return {
    cmd: "pnpm",
    args: ["install", ...extra],
  };
}

/**
 * Spawn a package manager. On Windows, spawn via `cmd.exe /c` so `.cmd`
 * shims resolve without `shell: true` (avoids spawn EINVAL + DEP0190).
 */
function runPm(
  cmd: string,
  args: string[],
  cwd: string,
): Promise<{ code: number; error?: string }> {
  return new Promise((resolve) => {
    const isWin = process.platform === "win32";
    const child = isWin
      ? spawn(process.env["ComSpec"] ?? "cmd.exe", ["/d", "/s", "/c", cmd, ...args], {
          cwd,
          stdio: "inherit",
          env: process.env,
          windowsHide: true,
        })
      : spawn(cmd, args, {
          cwd,
          stdio: "inherit",
          env: process.env,
        });
    child.on("error", (err) => {
      resolve({ code: 1, error: err.message });
    });
    child.on("close", (exit) => {
      resolve({ code: exit === null ? 1 : exit });
    });
  });
}

export const installCommand: CommandDefinition = {
  name: "install",
  description: "Install project dependencies (pnpm / npm / yarn)",
  usage: "ionic install [-- <pm args>]",
  async run(ctx): Promise<CliResult> {
    if (!existsSync(join(ctx.cwd, "package.json"))) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_INSTALL01",
          severity: "error",
          message: "No package.json in this directory",
          hint: "Run `ionic create my-app` first, then `cd my-app` and `ionic install`.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const detected = detectPm(ctx.cwd);
    const args = [...detected.args, ...ctx.positional];
    const cmd = detected.cmd;

    ctx.logger.info(`Running ${cmd} ${args.join(" ")}…`);

    const result = await runPm(cmd, args, ctx.cwd);

    if (result.error) {
      ctx.logger.error(
        `Failed to start ${cmd}: ${result.error}. Install pnpm (https://pnpm.io) or use npm.`,
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    if (result.code !== 0) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_INSTALL02",
          severity: "error",
          message: `Package manager exited with code ${result.code}`,
          hint: "@ionicfw/* is not on npm yet — create the app next to a local framework checkout so deps use file: links. Prefer a folder outside the monorepo.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    ctx.logger.success("Dependencies installed");
    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
