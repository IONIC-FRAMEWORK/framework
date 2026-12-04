/**
 * App production build — transpile app/ routes + emit Node server entry.
 * Uses esbuild (Phase 3 interim). Full IR pipeline remains separate.
 */

import {
  mkdirSync,
  writeFileSync,
  cpSync,
  existsSync,
  rmSync,
  readdirSync,
  statSync,
} from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import * as esbuild from "esbuild";
import { err, ok, type Result } from "@ionicfw/shared";

export interface BuildRouteInput {
  readonly path: string;
  readonly file: string;
  readonly score?: number;
}

export interface BuildAppOptions {
  readonly projectRoot: string;
  /** Absolute path to app/ source directory */
  readonly appDir: string;
  /** Absolute output directory (default: projectRoot/.ionic/dist) */
  readonly outDir?: string;
  readonly routes: readonly BuildRouteInput[];
  readonly minify?: boolean;
  readonly port?: number;
  readonly hostname?: string;
}

export interface BuiltRoute {
  readonly path: string;
  readonly file: string;
  readonly outFile: string;
  readonly score: number;
}

export interface BuildAppResult {
  readonly outDir: string;
  readonly routes: readonly BuiltRoute[];
  readonly serverEntry: string;
  readonly manifestPath: string;
  readonly clientEntry: string;
  readonly buildId: string;
}

function toJsOutFile(file: string): string {
  return file.replace(/\.(tsx|ts|jsx|js)$/i, ".js");
}

const SOURCE_RE = /\.(tsx|ts|jsx|js)$/i;

/** All compilable source files under appDir (pages, layouts, route handlers). */
function walkSources(dir: string, root: string, out: string[]): void {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walkSources(full, root, out);
    else if (
      st.isFile() &&
      SOURCE_RE.test(entry) &&
      !/\.d\.ts$/i.test(entry) &&
      !/\.test\./i.test(entry)
    ) {
      out.push(relative(root, full).split(sep).join("/"));
    }
  }
}

function assertSafeOutDir(outDir: string, projectRoot: string, appDir: string): void {
  const out = resolve(outDir);
  const contains = (parent: string, child: string) =>
    child === parent || child.startsWith(parent + sep);
  if (contains(out, resolve(projectRoot)) || contains(out, resolve(appDir))) {
    throw new Error(`Refusing to build into "${out}": it contains the project or app directory.`);
  }
}

function ionicExternalPlugin(projectRoot: string): esbuild.Plugin {
  return {
    name: "ionicfw-external",
    setup(build) {
      build.onResolve({ filter: /^@ionicfw\// }, (args) => ({
        path: args.path,
        external: true,
      }));
      // Keep node builtins external
      build.onResolve({ filter: /.*/ }, (args) => {
        if (args.path.startsWith("node:") || args.kind === "require-resolve") {
          return undefined;
        }
        return undefined;
      });
      void projectRoot;
    },
  };
}

/**
 * Build an IONIC app for Node SSR production.
 */
export async function buildApp(options: BuildAppOptions): Promise<Result<BuildAppResult, Error>> {
  try {
    const outDir = options.outDir ?? join(options.projectRoot, ".ionic", "dist");
    const routesDir = join(outDir, "routes");
    const clientDir = join(outDir, "client");
    const buildId = `build-${Date.now()}`;

    assertSafeOutDir(outDir, options.projectRoot, options.appDir);
    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(routesDir, { recursive: true });
    mkdirSync(clientDir, { recursive: true });

    const built: BuiltRoute[] = [];

    for (const route of options.routes) {
      if (!existsSync(join(options.appDir, route.file))) {
        return err(new Error(`Route source missing: ${route.file}`));
      }
    }

    // Compile every source file (pages, layouts, API route handlers) so the
    // production server can discover them exactly like the dev server does.
    const sources: string[] = [];
    walkSources(options.appDir, options.appDir, sources);
    const routeByFile = new Map(options.routes.map((r) => [r.file.split("\\").join("/"), r]));

    // One build with code splitting: modules shared between routes (e.g. an
    // in-memory store imported by a page and an API route) stay single instances.
    // Shared chunks go to `_chunks/` � underscore directories are never routes.
    await esbuild.build({
      entryPoints: sources.map((f) => join(options.appDir, f)),
      outdir: routesDir,
      outbase: options.appDir,
      chunkNames: "_chunks/[name]-[hash]",
      splitting: true,
      bundle: true,
      platform: "node",
      format: "esm",
      target: "node20",
      minify: options.minify ?? false,
      sourcemap: true,
      packages: "external",
      plugins: [ionicExternalPlugin(options.projectRoot)],
      logLevel: "silent",
    });

    for (const file of sources) {
      const route = routeByFile.get(file);
      if (route) {
        const rel = toJsOutFile(file);
        built.push({ path: route.path, file: rel, outFile: rel, score: route.score ?? 0 });
      }
    }

    const clientEntryRel = "client/entry.js";
    const clientEntryAbs = join(outDir, clientEntryRel);
    writeFileSync(
      clientEntryAbs,
      `/* IONIC client entry — hydration bootstrap (minimal). */
export function boot(globalName = "__IONIC__") {
  if (typeof window === "undefined") return;
  const data = window[globalName];
  if (data) console.debug("[ionic] hydration payload ready", data);
}
boot();
`,
      "utf8",
    );
    const publicSrc = join(options.projectRoot, "public");
    if (existsSync(publicSrc)) {
      cpSync(publicSrc, join(outDir, "public"), { recursive: true });
    }

    const port = options.port ?? 3000;
    const hostname = options.hostname ?? "0.0.0.0";
    const serverEntry = join(outDir, "server.mjs");

    writeFileSync(
      serverEntry,
      `#!/usr/bin/env node
/**
 * IONIC production server — generated by @ionicfw/compiler buildApp.
 */
import { createServer, createAppHandler } from "@ionicfw/server";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const routesDir = join(__dirname, "routes");
const port = Number(process.env.PORT ?? ${port});
const hostname = process.env.HOST ?? ${JSON.stringify(hostname)};

const fetch = createAppHandler({ appDir: routesDir, publicDir: join(__dirname, "public") });
const handle = await createServer({ port, hostname, fetch });
console.log(\`[ionic] listening on \${handle.url}\`);
`,
      "utf8",
    );

    const manifest = {
      version: 1,
      buildId,
      status: "ok",
      routes: built.map((r) => ({
        path: r.path,
        file: r.file,
        score: r.score,
      })),
      assets: {
        clientEntry: `/${clientEntryRel.replace(/\\/g, "/")}`,
        css: [] as string[],
        publicBase: "/",
        serverEntry: "server.mjs",
      },
      hydration: { nodes: {} as Record<string, unknown> },
    };

    const manifestPath = join(outDir, "app.manifest.json");
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

    return ok({
      outDir,
      routes: built,
      serverEntry,
      manifestPath,
      clientEntry: clientEntryAbs,
      buildId,
    });
  } catch (e) {
    return err(e instanceof Error ? e : new Error(String(e)));
  }
}
