import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";
import { text } from "../prompts/prompt.js";

function resolveDepVersion(cwd: string): string {
  let dir = cwd;
  for (let i = 0; i < 5; i++) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
      return "workspace:*";
    }
    const parent = resolve(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return "^0.1.0";
}

function scaffoldFiles(
  projectName: string,
  depVersion: string,
): Record<string, string> {
  const pkg = {
    name: projectName,
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
      dev: "ionic dev",
      build: "ionic build",
      test: "ionic test",
      lint: "ionic lint",
      doctor: "ionic doctor",
    },
    dependencies: {
      "@ionicfw/runtime": depVersion,
      "@ionicfw/signals": depVersion,
      "@ionicfw/router": depVersion,
    },
    devDependencies: {
      "@ionicfw/cli": depVersion,
      typescript: "^5.7.2",
    },
    engines: {
      node: ">=20",
    },
  };

  return {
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
pnpm dev
\`\`\`

See https://github.com/IONIC-FRAMEWORK/framework — architecture docs under \`docs/architecture/\`.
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
 * TSX + runtime wiring arrives in later framework phases.
 */
export const route = "/" as const;
export const title = "Welcome to IONIC" as const;

export default function Page() {
  return {
    tag: "main",
    children: ["Welcome to IONIC Framework"],
  };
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
}

function writeTree(root: string, files: Record<string, string>): void {
  for (const [relative, content] of Object.entries(files)) {
    const full = join(root, relative);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, content, "utf8");
  }
}

export const createCommand: CommandDefinition = {
  name: "create",
  description: "Scaffold a new IONIC application",
  usage: "ionic create [name]",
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

    ctx.logger.info(`Creating project in ${target}`);
    mkdirSync(target, { recursive: true });
    writeTree(target, scaffoldFiles(name, resolveDepVersion(ctx.cwd)));

    ctx.logger.success(`Created ${name}`);
    ctx.logger.info(`Next steps:`);
    ctx.logger.plain(`  cd ${name}`);
    ctx.logger.plain(`  pnpm install`);
    ctx.logger.plain(`  pnpm doctor`);
    ctx.logger.plain(`  pnpm dev`);

    return {
      exitCode: 0,
      message: `Created ${name}`,
      diagnostics: ctx.diagnostics,
    };
  },
};
