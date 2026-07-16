import { createDiagnostic } from "@ionicfw/shared";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  DEFAULT_IONIC_CONFIG,
  type IonicConfig,
} from "./types.js";

/**
 * Load IonicConfig from cwd. Zero-config: return defaults when no config file exists.
 * Supports `ionic.config.json` today; `ionic.config.ts` is detected and warned as deferred.
 */
export function loadConfig(cwd: string): {
  config: IonicConfig;
  diagnostics: ReturnType<typeof createDiagnostic>[];
} {
  const diagnostics: ReturnType<typeof createDiagnostic>[] = [];
  const jsonPath = join(cwd, "ionic.config.json");
  const tsPath = join(cwd, "ionic.config.ts");

  if (existsSync(tsPath) && !existsSync(jsonPath)) {
    diagnostics.push(
      createDiagnostic({
        code: "IONIC_CLI010",
        severity: "info",
        message: "ionic.config.ts found — TypeScript config loading lands with the compiler.",
        hint: "Use ionic.config.json for overrides until Phase 3, or rely on zero-config defaults.",
        file: tsPath,
      }),
    );
  }

  if (!existsSync(jsonPath)) {
    return { config: DEFAULT_IONIC_CONFIG, diagnostics };
  }

  try {
    const raw = JSON.parse(readFileSync(jsonPath, "utf8")) as Partial<IonicConfig>;
    const config: IonicConfig = {
      appDir: typeof raw.appDir === "string" ? raw.appDir : DEFAULT_IONIC_CONFIG.appDir,
      server: {
        port:
          typeof raw.server?.port === "number"
            ? raw.server.port
            : DEFAULT_IONIC_CONFIG.server.port,
        hostname:
          typeof raw.server?.hostname === "string"
            ? raw.server.hostname
            : DEFAULT_IONIC_CONFIG.server.hostname,
      },
      plugins: Array.isArray(raw.plugins)
        ? raw.plugins.filter((p): p is string => typeof p === "string")
        : [],
    };
    return { config, diagnostics };
  } catch (error) {
    diagnostics.push(
      createDiagnostic({
        code: "IONIC_CLI011",
        severity: "error",
        message: `Failed to parse ionic.config.json: ${error instanceof Error ? error.message : String(error)}`,
        file: jsonPath,
        fixes: [{ title: "Fix JSON syntax", fixId: "fix-ionic-config-json" }],
      }),
    );
    return { config: DEFAULT_IONIC_CONFIG, diagnostics };
  }
}
