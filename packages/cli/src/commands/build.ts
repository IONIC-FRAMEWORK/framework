import { createDiagnostic } from "@ionicfw/shared";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CommandDefinition, CliResult } from "../core/types.js";
import { PluginHost, createCorePlugin } from "../core/plugins.js";

/**
 * Production build orchestrator.
 * Emits build:before/after hooks; full compile arrives with @ionicfw/compiler Phase 3.
 */
export const buildCommand: CommandDefinition = {
  name: "build",
  description: "Build for production",
  usage: "ionic build",
  async run(ctx): Promise<CliResult> {
    const appDir = join(ctx.cwd, ctx.config.appDir);
    if (!existsSync(appDir)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BUILD01",
          severity: "error",
          message: `App directory not found: ${ctx.config.appDir}`,
          hint: "Create routes under app/ or run `ionic create`.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const host = new PluginHost(ctx.cwd, ctx.config, ctx.logger);
    host.register(createCorePlugin());
    await host.setupAll();
    await host.emit("build:before", {
      command: "build",
      cwd: ctx.cwd,
      config: ctx.config,
    });

    const outDir = join(ctx.cwd, ".ionic", "dist");
    mkdirSync(outDir, { recursive: true });

    // Placeholder manifest so tooling can assume the output root exists.
    // Real AppManifest is produced by the compiler (Phase 3).
    const placeholder = {
      version: 1,
      routes: [],
      assets: { clientEntry: "", css: [], publicBase: "/" },
      hydration: { nodes: {} },
      buildId: `pending-${Date.now()}`,
      status: "awaiting-compiler",
    };
    writeFileSync(
      join(outDir, "app.manifest.json"),
      `${JSON.stringify(placeholder, null, 2)}\n`,
      "utf8",
    );

    await host.emit("build:after", {
      command: "build",
      cwd: ctx.cwd,
      config: ctx.config,
    });

    ctx.logger.info(`Prepared output root at ${outDir}`);
    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_BUILD02",
        severity: "error",
        message:
          "Production compile is not available yet — @ionicfw/compiler lands in Phase 3.",
        hint: "The CLI prepared .ionic/dist/ and ran build hooks. Full emit comes with the compiler.",
        fixes: [{ title: "Run doctor", fixId: "run-ionic-doctor" }],
      }),
    );

    return { exitCode: 1, diagnostics: ctx.diagnostics };
  },
};
