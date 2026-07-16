import { createDiagnostic } from "@ionicfw/shared";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { CommandDefinition, CliResult } from "../core/types.js";
import { PluginHost, createCorePlugin } from "../core/plugins.js";

async function importRouter(cwd: string) {
  const file = join(cwd, "node_modules", "@ionicfw", "router", "dist", "index.js");
  if (!existsSync(file)) {
    throw new Error("Cannot find @ionicfw/router — run ionic install.");
  }
  return import(pathToFileURL(file).href) as Promise<{
    discoverAppFiles: (appDir: string) => string[];
    parseRoutesFromFiles: (
      files: readonly string[],
    ) => readonly { path: string; file: string; score: number }[];
  }>;
}

/**
 * Production build orchestrator.
 * Emits route manifest today; full client/SSR emit lands with @ionicfw/compiler.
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

    let routes: { path: string; file: string; score: number }[] = [];
    try {
      const router = await importRouter(ctx.cwd);
      const files = router.discoverAppFiles(appDir);
      routes = [...router.parseRoutesFromFiles(files)].map((r) => ({
        path: r.path,
        file: r.file,
        score: r.score,
      }));
    } catch (err) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BUILD03",
          severity: "error",
          message: err instanceof Error ? err.message : String(err),
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const manifest = {
      version: 1,
      routes,
      assets: { clientEntry: "", css: [] as string[], publicBase: "/" },
      hydration: { nodes: {} as Record<string, unknown> },
      buildId: `dev-${Date.now()}`,
      status: "routes-ready",
      note: "Client/SSR emit awaits @ionicfw/compiler Phase 3. Use `ionic dev` for SSR today.",
    };
    writeFileSync(
      join(outDir, "app.manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
      "utf8",
    );

    await host.emit("build:after", {
      command: "build",
      cwd: ctx.cwd,
      config: ctx.config,
    });

    ctx.logger.success(`Built route manifest → ${join(outDir, "app.manifest.json")}`);
    ctx.logger.info(`Discovered ${routes.length} route(s). Run \`ionic dev\` to serve with SSR.`);
    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_BUILD02",
        severity: "warning",
        message:
          "Client bundle emit is not available yet — @ionicfw/compiler Phase 3. Route manifest was written.",
        hint: "Use `ionic dev` for local SSR until the compiler lands.",
      }),
    );

    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
