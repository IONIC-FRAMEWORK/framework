import { createDiagnostic } from "@ionicfw/shared";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CommandDefinition, CliResult } from "../core/types.js";

const SECRET_KEYS = [
  "DATABASE_URL",
  "AUTH_SECRET",
  "OPENAI_API_KEY",
  "ANTHROPIC_API_KEY",
] as const;

function checkNodeEngine(): ReturnType<typeof createDiagnostic> {
  const major = Number.parseInt(process.versions.node.split(".")[0] ?? "0", 10);
  if (major >= 20) {
    return createDiagnostic({
      code: "IONIC_DOC_NODE",
      severity: "info",
      message: `Node.js ${process.versions.node} (>=20 required)`,
    });
  }
  return createDiagnostic({
    code: "IONIC_DOC_NODE",
    severity: "error",
    message: `Node.js ${process.versions.node} is below the required >=20`,
    hint: "Upgrade Node.js to version 20 or later.",
    fixes: [{ title: "Install Node 20+", fixId: "upgrade-node" }],
  });
}

function checkPackageJson(cwd: string): ReturnType<typeof createDiagnostic>[] {
  const pkgPath = join(cwd, "package.json");
  if (!existsSync(pkgPath)) {
    return [
      createDiagnostic({
        code: "IONIC_DOC_PKG",
        severity: "warning",
        message: "No package.json in working directory",
        hint: "Run doctor inside an app, or scaffold with `ionic create`.",
      }),
    ];
  }

  const out: ReturnType<typeof createDiagnostic>[] = [
    createDiagnostic({
      code: "IONIC_DOC_PKG",
      severity: "info",
      message: "package.json found",
      file: pkgPath,
    }),
  ];

  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const ionicDeps = Object.keys(deps).filter((k) => k.startsWith("@ionicfw/"));
    out.push(
      createDiagnostic({
        code: "IONIC_DOC_IONS",
        severity: "info",
        message:
          ionicDeps.length > 0
            ? `Found ${ionicDeps.length} @ionicfw/* dependencies`
            : "No @ionicfw/* dependencies declared yet",
      }),
    );
  } catch (error) {
    out.push(
      createDiagnostic({
        code: "IONIC_DOC_PKG",
        severity: "error",
        message: `Invalid package.json: ${error instanceof Error ? error.message : String(error)}`,
        file: pkgPath,
      }),
    );
  }

  return out;
}

function checkAppDir(
  cwd: string,
  appDir: string,
): ReturnType<typeof createDiagnostic> {
  const path = join(cwd, appDir);
  if (existsSync(path)) {
    return createDiagnostic({
      code: "IONIC_DOC_APP",
      severity: "info",
      message: `App directory present: ${appDir}/`,
      file: path,
    });
  }
  return createDiagnostic({
    code: "IONIC_DOC_APP",
    severity: "warning",
    message: `App directory missing: ${appDir}/`,
    hint: "Create routes under app/ or run `ionic create`.",
  });
}

function checkEnvPresence(cwd: string): ReturnType<typeof createDiagnostic>[] {
  const envPath = join(cwd, ".env");
  const examplePath = join(cwd, ".env.example");
  const out: ReturnType<typeof createDiagnostic>[] = [];

  if (existsSync(examplePath)) {
    out.push(
      createDiagnostic({
        code: "IONIC_DOC_ENVEX",
        severity: "info",
        message: ".env.example present",
        file: examplePath,
      }),
    );
  }

  if (!existsSync(envPath)) {
    out.push(
      createDiagnostic({
        code: "IONIC_DOC_ENV",
        severity: "info",
        message: ".env not found (ok for zero-config)",
      }),
    );
    return out;
  }

  let content = "";
  try {
    content = readFileSync(envPath, "utf8");
  } catch {
    out.push(
      createDiagnostic({
        code: "IONIC_DOC_ENV",
        severity: "warning",
        message: ".env exists but could not be read",
        file: envPath,
      }),
    );
    return out;
  }

  for (const key of SECRET_KEYS) {
    const present = new RegExp(`^${key}=.`, "m").test(content);
    out.push(
      createDiagnostic({
        code: "IONIC_DOC_SECRET",
        severity: "info",
        message: present ? `${key} is set` : `${key} is not set`,
      }),
    );
  }

  return out;
}

function checkDist(cwd: string): ReturnType<typeof createDiagnostic> {
  const dist = join(cwd, ".ionic", "dist");
  if (existsSync(dist)) {
    return createDiagnostic({
      code: "IONIC_DOC_DIST",
      severity: "info",
      message: ".ionic/dist present",
      file: dist,
    });
  }
  return createDiagnostic({
    code: "IONIC_DOC_DIST",
    severity: "info",
    message: ".ionic/dist not built yet",
    hint: "Run `ionic build` after the compiler is available.",
  });
}

export const doctorCommand: CommandDefinition = {
  name: "doctor",
  description: "Diagnose environment and project issues",
  usage: "ionic doctor",
  async run(ctx): Promise<CliResult> {
    ctx.logger.info("Running IONIC doctor…");

    const checks = [
      checkNodeEngine(),
      ...checkPackageJson(ctx.cwd),
      checkAppDir(ctx.cwd, ctx.config.appDir),
      ...checkEnvPresence(ctx.cwd),
      checkDist(ctx.cwd),
      createDiagnostic({
        code: "IONIC_DOC_COMPILER",
        severity: "info",
        message: `IONIC_COMPILER=${process.env["IONIC_COMPILER"] ?? "ts"}`,
      }),
    ];

    for (const d of checks) ctx.addDiagnostic(d);

    const errors = checks.filter((d) => d.severity === "error").length;
    const warnings = checks.filter((d) => d.severity === "warning").length;
    ctx.logger.success(
      `Doctor finished — ${errors} error(s), ${warnings} warning(s)`,
    );

    return {
      exitCode: errors > 0 ? 1 : 0,
      diagnostics: ctx.diagnostics,
    };
  },
};
