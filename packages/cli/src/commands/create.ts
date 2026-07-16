import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";
import { text } from "../prompts/prompt.js";

function findFrameworkRoot(start: string): string | null {
  let dir = start;
  for (let i = 0; i < 8; i++) {
    const ws = join(dir, "pnpm-workspace.yaml");
    const cliPkg = join(dir, "packages", "cli", "package.json");
    if (existsSync(ws) && existsSync(cliPkg)) return dir;
    const parent = resolve(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

/** Resolve monorepo from this CLI build (npm link / file: install). */
function findFrameworkRootFromCli(): string | null {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    return findFrameworkRoot(here);
  } catch {
    return null;
  }
}

function isPathInside(child: string, parent: string): boolean {
  const c = resolve(child).toLowerCase();
  const p = resolve(parent).toLowerCase();
  return c === p || c.startsWith(`${p}\\`) || c.startsWith(`${p}/`);
}

/**
 * Prefer a local checkout via an app-local pnpm workspace that includes
 * `packages/*` from the framework monorepo (so nested workspace:* deps resolve).
 * Semver only after packages are published to npm.
 */
function resolveDepSpec(
  projectRoot: string,
  searchFrom: string,
): {
  kind: "workspace" | "semver";
  specFor: (pkg: string) => string;
  note: string;
  packagesGlob: string | null;
} {
  const frameworkRoot =
    findFrameworkRoot(searchFrom) ??
    findFrameworkRoot(projectRoot) ??
    findFrameworkRootFromCli();

  if (frameworkRoot) {
    const toPackages = relative(projectRoot, join(frameworkRoot, "packages")).replace(
      /\\/g,
      "/",
    );
    return {
      kind: "workspace",
      packagesGlob: `${toPackages}/*`,
      specFor: () => "workspace:*",
      note: `Using local framework workspace (${toPackages}/*)`,
    };
  }
  return {
    kind: "semver",
    packagesGlob: null,
    specFor: () => "^0.1.0",
    note: "@ionicfw/* is not on npm yet — need a local framework checkout linked to this CLI.",
  };
}

function scaffoldFiles(
  projectName: string,
  specFor: (pkg: string) => string,
  packagesGlob: string | null,
): Record<string, string> {
  const pkg = {
    name: projectName,
    version: "0.1.0",
    private: true,
    type: "module",
    packageManager: "pnpm@9.15.0",
    scripts: {
      dev: "ionic dev",
      build: "ionic build",
      start: "node .ionic/dist/server.mjs",
      test: "ionic test",
      lint: "ionic lint",
      doctor: "ionic doctor",
    },
    dependencies: {
      "@ionicfw/runtime": specFor("runtime"),
      "@ionicfw/signals": specFor("signals"),
      "@ionicfw/router": specFor("router"),
      "@ionicfw/server": specFor("server"),
      "@ionicfw/compiler": specFor("compiler"),
    },
    devDependencies: {
      "@ionicfw/cli": specFor("cli"),
      typescript: "^5.7.2",
    },
    engines: {
      node: ">=20",
    },
  };

  const files: Record<string, string> = {
    "package.json": `${JSON.stringify(pkg, null, 2)}\n`,
    "tsconfig.json": `${JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          strict: true,
          jsx: "preserve",
          rootDir: ".",
          outDir: "dist",
          skipLibCheck: true,
        },
        include: ["app/**/*", "src/**/*"],
      },
      null,
      2,
    )}\n`,
    "README.md": `# ${projectName}

Scaffolded with IONIC Framework CLI.

\`\`\`bash
pnpm install
# or: ionic install
ionic doctor
ionic build
node .ionic/dist/server.mjs
# or during development:
ionic dev
\`\`\`

> \`ionic dev\` is **not available yet** — it needs the compiler (Phase 3) and HTTP listener. See the framework [ROADMAP.md](https://github.com/IONIC-FRAMEWORK/framework/blob/main/ROADMAP.md).

Framework: https://github.com/IONIC-FRAMEWORK/framework
`,
    ".env.example": `# Copy to .env and fill values. Never commit .env.
# DATABASE_URL=
# AUTH_SECRET=
`,
    ".gitignore": `node_modules/
.ionic/
dist/
.env
.env.local
*.log
.DS_Store
`,
    "public/.gitkeep": "",
    "app/index.ts": `/**
 * Home route — file-based routing resolves app/index → /
 */
import { h } from "@ionicfw/runtime";

export const route = "/" as const;
export const title = "Welcome to IONIC" as const;

export default function Page() {
  return h("main", null, "Welcome to IONIC Framework");
}
`,
    "ionic.config.json": `${JSON.stringify(
      {
        appDir: "app",
        server: { port: 3000, hostname: "localhost" },
        plugins: [],
      },
      null,
      2,
    )}\n`,
  };

  if (packagesGlob) {
    // Quote path so spaces (e.g. "IONIC Framework") stay valid YAML
    files["pnpm-workspace.yaml"] = `packages:\n  - "."\n  - ${JSON.stringify(packagesGlob)}\n`;
    // pnpm 10+ may block transitive build scripts; allow for local app scaffolds
    files[".npmrc"] = "dangerouslyAllowAllBuilds=true\n";
  }

  return files;
}

function writeTree(root: string, files: Record<string, string>): void {
  for (const [relativePath, content] of Object.entries(files)) {
    const full = join(root, relativePath);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, content, "utf8");
  }
}

export const createCommand: CommandDefinition = {
  name: "create",
  description: "Scaffold a new IONIC application",
  usage: "ionic create [name] [--force]",
  async run(ctx): Promise<CliResult> {
    let name =
      ctx.positional[0] ??
      (await text("Project name", "my-app", { yes: ctx.yes }));

    name = name.trim().replace(/\\/g, "/").split("/").filter(Boolean).pop() ?? name;
    if (!name || name.length > 64) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_CREATE01",
          severity: "error",
          message: `Invalid project name "${name}"`,
          hint: "Use 1–64 characters: start with a letter or number; then letters, numbers, dashes, or underscores.",
          fixes: [{ title: "Try my-app", fixId: "create-rename" }],
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }
    if (!/^[a-z0-9][a-z0-9-_]*$/i.test(name)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_CREATE01",
          severity: "error",
          message: `Invalid project name "${name}"`,
          hint: "Use letters, numbers, dashes, or underscores. Example: my-app",
          fixes: [{ title: "Try my-app", fixId: "create-rename" }],
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const target = resolve(ctx.cwd, name);
    if (existsSync(target)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_CREATE02",
          severity: "error",
          message: `Target directory already exists: ${target}`,
          hint: "Choose a different name or remove the directory.",
          fixes: [{ title: "Pick another name", fixId: "create-rename" }],
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const frameworkRoot = findFrameworkRoot(ctx.cwd);
    const force = ctx.flags["force"] === true;
    if (frameworkRoot && isPathInside(target, frameworkRoot) && !force) {
      const outside = resolve(frameworkRoot, "..");
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_CREATE03",
          severity: "error",
          message:
            "Refusing to scaffold inside the framework monorepo (pnpm will attach to the workspace).",
          hint: `cd "${outside}" then run: ionic create ${name}\nOr pass --force to override (not recommended).`,
          fixes: [{ title: "Create outside the repo", fixId: "create-outside" }],
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }
    if (frameworkRoot && isPathInside(target, frameworkRoot) && force) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_CREATE03",
          severity: "warning",
          message: "Scaffolding inside the framework monorepo (--force).",
          hint: "pnpm install from this app may still use the parent workspace.",
        }),
      );
    }

    const deps = resolveDepSpec(target, ctx.cwd);
    if (deps.kind === "semver") {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_CREATE04",
          severity: "error",
          message:
            "Cannot scaffold installable deps — @ionicfw/* is not on npm and no local framework checkout was found.",
          hint: "From a clone: cd packages/cli && pnpm build && npm link — then re-run ionic create outside the monorepo.",
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    ctx.logger.info(`Creating project in ${target}`);
    mkdirSync(target, { recursive: true });
    writeTree(target, scaffoldFiles(name, deps.specFor, deps.packagesGlob));

    ctx.logger.success(`Created ${name}`);
    ctx.logger.info(deps.note);
    ctx.logger.info("Next steps:");
    ctx.logger.plain(`  cd ${name}`);
    ctx.logger.plain("  pnpm install          # or: ionic install");
    ctx.logger.plain("  ionic doctor");
    ctx.logger.plain("  ionic build && node .ionic/dist/server.mjs");
    ctx.logger.plain("  # or: ionic dev");

    return {
      exitCode: 0,
      message: `Created ${name}`,
      diagnostics: ctx.diagnostics,
    };
  },
};
