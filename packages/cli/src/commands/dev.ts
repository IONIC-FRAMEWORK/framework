import { createDiagnostic } from "@ionicfw/shared";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CommandDefinition, CliResult } from "../core/types.js";

/**
 * Dev server — waits on @ionicfw/compiler + @ionicfw/server.
 * CLI validates the project and prints a clear readiness diagnostic.
 */
export const devCommand: CommandDefinition = {
  name: "dev",
  description: "Start the development server",
  usage: "ionic dev",
  async run(ctx): Promise<CliResult> {
    const appDir = join(ctx.cwd, ctx.config.appDir);
    if (!existsSync(appDir)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_DEV01",
          severity: "error",
          message: `App directory not found: ${ctx.config.appDir}`,
          hint: "Run `ionic create` or create an app/ folder with routes.",
          fixes: [{ title: "Scaffold a project", fixId: "run-ionic-create" }],
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const port = ctx.config.server.port;
    const hostname = ctx.config.server.hostname;

    ctx.logger.info(
      `Dev server requested on http://${hostname}:${port} (appDir=${ctx.config.appDir})`,
    );

    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_DEV02",
        severity: "error",
        message:
          "Development server is not available yet — needs the compiler (Phase 3) and HTTP listener (Phase 7 remainder). Streaming SSR already exists in @ionicfw/server.",
        hint: "Project layout looks valid. Track progress in docs/roadmap.md, then re-run `ionic dev`.",
        fixes: [
          { title: "Run doctor", fixId: "run-ionic-doctor" },
          { title: "Check roadmap", fixId: "read-roadmap" },
        ],
      }),
    );

    return { exitCode: 1, diagnostics: ctx.diagnostics };
  },
};
