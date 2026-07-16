import { createDiagnostic } from "@ionicfw/shared";
import { existsSync, writeFileSync } from "node:fs";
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

async function importCompiler(cwd: string) {
  const file = join(
    cwd,
    "node_modules",
    "@ionicfw",
    "compiler",
    "dist",
    "index.js",
  );
  if (!existsSync(file)) {
    throw new Error(
      "Cannot find @ionicfw/compiler — add it to dependencies and run ionic install.",
    );
  }
  return import(pathToFileURL(file).href) as Promise<{
    buildApp: (opts: {
      projectRoot: string;
      appDir: string;
      outDir?: string;
      routes: readonly { path: string; file: string; score?: number }[];
      minify?: boolean;
      port?: number;
      hostname?: string;
    }) => Promise<
      | { ok: true; value: {
          outDir: string;
          routes: readonly unknown[];
          serverEntry: string;
          manifestPath: string;
          buildId: string;
        } }
      | { ok: false; error: Error }
    >;
  }>;
}

/**
 * Production build — transpile app/ + emit Node SSR server via @ionicfw/compiler.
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

    if (routes.length === 0) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BUILD04",
          severity: "error",
          message: "No routes found under app/",
          hint: "Add app/index.ts (or app/page.tsx) exporting a default page component.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    let compiler;
    try {
      compiler = await importCompiler(ctx.cwd);
    } catch (err) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BUILD05",
          severity: "error",
          message: err instanceof Error ? err.message : String(err),
          hint: "Add \"@ionicfw/compiler\": \"workspace:*\" (or file link) and run ionic install.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const outDir = join(ctx.cwd, ".ionic", "dist");
    const result = await compiler.buildApp({
      projectRoot: ctx.cwd,
      appDir,
      outDir,
      routes,
      minify: false,
      port: ctx.config.server.port,
      hostname: ctx.config.server.hostname === "localhost"
        ? "0.0.0.0"
        : ctx.config.server.hostname,
    });

    if (!result.ok) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_BUILD06",
          severity: "error",
          message: result.error.message,
          hint: "Fix TypeScript errors in app/ and retry.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    // Convenience start script pointer
    writeFileSync(
      join(outDir, "README.txt"),
      `IONIC production build (${result.value.buildId})

Start:
  node .ionic/dist/server.mjs

Or from package.json:
  pnpm start
`,
      "utf8",
    );

    await host.emit("build:after", {
      command: "build",
      cwd: ctx.cwd,
      config: ctx.config,
    });

    ctx.logger.success(`Production build → ${result.value.outDir}`);
    ctx.logger.info(
      `${result.value.routes.length} route(s) · server ${result.value.serverEntry}`,
    );
    ctx.logger.info("Start with: node .ionic/dist/server.mjs");

    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
