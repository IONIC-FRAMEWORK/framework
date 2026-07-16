import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";

function detectPm(cwd: string): { cmd: string; argsPrefix: string[] } {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) {
    return {
      cmd: process.platform === "win32" ? "pnpm.cmd" : "pnpm",
      argsPrefix: ["install"],
    };
  }
  if (existsSync(join(cwd, "yarn.lock"))) {
    return {
      cmd: process.platform === "win32" ? "yarn.cmd" : "yarn",
      argsPrefix: ["install"],
    };
  }
  if (existsSync(join(cwd, "package-lock.json"))) {
    return {
      cmd: process.platform === "win32" ? "npm.cmd" : "npm",
      argsPrefix: ["install"],
    };
  }
  // Default to pnpm (framework standard)
  return {
    cmd: process.platform === "win32" ? "pnpm.cmd" : "pnpm",
    argsPrefix: ["install"],
  };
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

    const { cmd, argsPrefix } = detectPm(ctx.cwd);
    const extra = [...ctx.positional];
    const args = [...argsPrefix, ...extra];

    ctx.logger.info(`Running ${cmd} ${args.join(" ")}…`);

    const code = await new Promise<number>((resolve) => {
      const child = spawn(cmd, args, {
        cwd: ctx.cwd,
        stdio: "inherit",
        env: process.env,
        shell: false,
      });
      child.on("error", (err) => {
        ctx.logger.error(
          `Failed to start ${cmd}: ${err.message}. Install pnpm (https://pnpm.io) or use npm.`,
        );
        resolve(1);
      });
      child.on("close", (exit) => resolve(exit === null ? 1 : exit));
    });

    if (code !== 0) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_INSTALL02",
          severity: "error",
          message: `Package manager exited with code ${code}`,
          hint: "@ionicfw/* is not on npm yet — create the app next to a local framework checkout so deps use file: links.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    ctx.logger.success("Dependencies installed");
    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
