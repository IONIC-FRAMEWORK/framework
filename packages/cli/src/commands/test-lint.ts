import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";

function readScripts(cwd: string): Record<string, string> {
  const pkgPath = join(cwd, "package.json");
  if (!existsSync(pkgPath)) return {};
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
      scripts?: Record<string, string>;
    };
    return pkg.scripts ?? {};
  } catch {
    return {};
  }
}

function runScript(
  cwd: string,
  command: string,
  args: readonly string[],
): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn(command, [...args], {
      cwd,
      stdio: "inherit",
      shell: process.platform === "win32",
      env: process.env,
    });
    child.on("error", () => resolve(1));
    child.on("close", (code) => resolve(code ?? 1));
  });
}

export const testCommand: CommandDefinition = {
  name: "test",
  description: "Run project tests",
  usage: "ionic test",
  async run(ctx): Promise<CliResult> {
    const scripts = readScripts(ctx.cwd);
    const hasVitest =
      existsSync(join(ctx.cwd, "node_modules", "vitest")) ||
      existsSync(join(ctx.cwd, "vitest.config.ts")) ||
      existsSync(join(ctx.cwd, "vitest.config.js"));

    if (scripts["test"] && !scripts["test"].includes("ionic test")) {
      ctx.logger.info("Running package.json test script…");
      const code = await runScript(ctx.cwd, "pnpm", ["run", "test", ...ctx.positional]);
      return {
        exitCode: code === 0 ? 0 : 1,
        diagnostics: ctx.diagnostics,
      };
    }

    if (hasVitest) {
      ctx.logger.info("Running vitest…");
      const code = await runScript(ctx.cwd, "pnpm", [
        "exec",
        "vitest",
        "run",
        ...ctx.positional,
      ]);
      return {
        exitCode: code === 0 ? 0 : 1,
        diagnostics: ctx.diagnostics,
      };
    }

    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_TEST01",
        severity: "error",
        message: "No test runner detected.",
        hint: "Add vitest or a package.json \"test\" script.",
        fixes: [{ title: "Add vitest", fixId: "add-vitest" }],
      }),
    );
    return { exitCode: 1, diagnostics: ctx.diagnostics };
  },
};

export const lintCommand: CommandDefinition = {
  name: "lint",
  description: "Lint the project",
  usage: "ionic lint",
  async run(ctx): Promise<CliResult> {
    const scripts = readScripts(ctx.cwd);

    if (scripts["lint"] && !scripts["lint"].includes("ionic lint")) {
      ctx.logger.info("Running package.json lint script…");
      const code = await runScript(ctx.cwd, "pnpm", ["run", "lint", ...ctx.positional]);
      return {
        exitCode: code === 0 ? 0 : 1,
        diagnostics: ctx.diagnostics,
      };
    }

    const hasEslint =
      existsSync(join(ctx.cwd, "eslint.config.js")) ||
      existsSync(join(ctx.cwd, "eslint.config.mjs")) ||
      existsSync(join(ctx.cwd, ".eslintrc.cjs")) ||
      existsSync(join(ctx.cwd, ".eslintrc.json"));

    if (hasEslint) {
      ctx.logger.info("Running eslint…");
      const code = await runScript(ctx.cwd, "pnpm", [
        "exec",
        "eslint",
        ".",
        ...ctx.positional,
      ]);
      return {
        exitCode: code === 0 ? 0 : 1,
        diagnostics: ctx.diagnostics,
      };
    }

    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_LINT01",
        severity: "warning",
        message: "No linter configured yet.",
        hint: "Add eslint or a package.json \"lint\" script. Framework lint defaults arrive in a later phase.",
      }),
    );
    // Warning-only: not a hard failure for zero-config projects
    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
