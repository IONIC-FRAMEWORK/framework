import { createDiagnostic } from "@ionicfw/shared";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CommandDefinition, CliResult } from "../core/types.js";

export const upgradeCommand: CommandDefinition = {
  name: "upgrade",
  description: "Upgrade @ionicfw/* packages",
  usage: "ionic upgrade",
  async run(ctx): Promise<CliResult> {
    const pkgPath = join(ctx.cwd, "package.json");
    if (!existsSync(pkgPath)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_UP01",
          severity: "error",
          message: "No package.json found",
          hint: "Run upgrade inside an application directory.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const ionicDeps = Object.keys(deps).filter((k) => k.startsWith("@ionicfw/"));

    if (ionicDeps.length === 0) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_UP02",
          severity: "warning",
          message: "No @ionicfw/* dependencies to upgrade",
        }),
      );
      return { exitCode: 0, diagnostics: ctx.diagnostics };
    }

    ctx.logger.info(`Found packages:\n  ${ionicDeps.join("\n  ")}`);
    ctx.logger.info(
      "Workspace projects track monorepo versions. Published upgrades will use the registry.",
    );

    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_UP03",
        severity: "info",
        message:
          "Automatic registry upgrade is deferred until packages are published to npm.",
        hint: "In this monorepo, bump versions via the workspace and pnpm install.",
      }),
    );

    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
