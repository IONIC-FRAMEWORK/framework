import { createDiagnostic } from "@ionicfw/shared";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { CommandDefinition, CliResult } from "../core/types.js";

async function importServer(cwd: string) {
  const candidates = [
    join(cwd, "node_modules", "@ionicfw", "server", "dist", "index.js"),
    join(cwd, "node_modules", "@ionicfw", "server", "index.js"),
  ];
  for (const file of candidates) {
    if (existsSync(file)) {
      return import(pathToFileURL(file).href) as Promise<{
        createServer: (opts: {
          port?: number;
          hostname?: string;
          fetch: (req: Request) => Promise<Response>;
        }) => Promise<{ url: string; close: () => Promise<void> }>;
        createAppHandler: (opts: {
          appDir: string;
          publicDir?: string;
          dev?: boolean;
        }) => (req: Request) => Promise<Response>;
      }>;
    }
  }
  throw new Error(
    "Cannot find @ionicfw/server in this project. Add it to dependencies and run ionic install.",
  );
}

/**
 * Dev server — file routes under app/ + SSR via @ionicfw/server.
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

    let serverMod;
    try {
      serverMod = await importServer(ctx.cwd);
    } catch (err) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_DEV03",
          severity: "error",
          message: err instanceof Error ? err.message : String(err),
          hint: "Ensure package.json lists @ionicfw/server and run `ionic install`.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const { createServer, createAppHandler } = serverMod;
    const fetch = createAppHandler({
      appDir,
      publicDir: join(ctx.cwd, "public"),
      dev: true,
    });
    const handle = await createServer({ port, hostname, fetch });

    ctx.logger.success(`Dev server ready at ${handle.url}`);
    ctx.logger.info(`Serving routes from ${ctx.config.appDir}/ — Ctrl+C to stop`);

    await new Promise<void>((resolve) => {
      const stop = () => {
        void handle.close().finally(() => resolve());
      };
      process.once("SIGINT", stop);
      process.once("SIGTERM", stop);
    });

    ctx.logger.info("Dev server stopped");
    return { exitCode: 0, diagnostics: ctx.diagnostics };
  },
};
