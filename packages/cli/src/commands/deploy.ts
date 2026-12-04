import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";
import { select } from "../prompts/prompt.js";

export const deployCommand: CommandDefinition = {
  name: "deploy",
  description: "Deploy to a supported target",
  usage: "ionic deploy [--target docker|vps] [--force]",
  async run(ctx): Promise<CliResult> {
    const targets = [
      { value: "docker", label: "Docker" },
      { value: "vps", label: "VPS" },
      { value: "railway", label: "Railway" },
      { value: "coolify", label: "Coolify" },
      { value: "cloudflare", label: "Cloudflare" },
      { value: "vercel", label: "Vercel" },
      { value: "netlify", label: "Netlify" },
    ] as const;

    const flagTarget = ctx.flags["target"];
    const target =
      typeof flagTarget === "string"
        ? flagTarget
        : await select("Deploy target", [...targets], {
            yes: ctx.yes,
            defaultValue: "docker",
          });

    const allowed = new Set<string>(targets.map((t) => t.value));
    if (!allowed.has(target)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_DEPLOY02",
          severity: "error",
          message: `Unknown deploy target "${target}"`,
          hint: `Supported targets: ${[...allowed].join(", ")}`,
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    const { deploy, IMPLEMENTED_TARGETS } = await import("@ionicfw/deploy");
    if (!(IMPLEMENTED_TARGETS as readonly string[]).includes(target)) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_DEPLOY01",
          severity: "error",
          message: `Deploy target "${target}" is planned but not implemented yet.`,
          hint: `Implemented targets: ${IMPLEMENTED_TARGETS.join(", ")}.`,
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }

    try {
      const result = await deploy({
        target: target as "docker" | "vps",
        projectDir: ctx.cwd,
        force: ctx.flags["force"] === true,
      });
      for (const f of result.files) ctx.logger.success(`Wrote ${f}`);
      for (const line of result.logs) ctx.logger.info(line);
      return { exitCode: 0, diagnostics: ctx.diagnostics };
    } catch (err) {
      ctx.addDiagnostic(
        createDiagnostic({
          code: "IONIC_CLI_DEPLOY03",
          severity: "error",
          message: err instanceof Error ? err.message : String(err),
        }),
      );
      return { exitCode: 1, diagnostics: ctx.diagnostics };
    }
  },
};
