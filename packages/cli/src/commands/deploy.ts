import { createDiagnostic } from "@ionicfw/shared";
import type { CommandDefinition, CliResult } from "../core/types.js";
import { select } from "../prompts/prompt.js";

export const deployCommand: CommandDefinition = {
  name: "deploy",
  description: "Deploy to a supported target",
  usage: "ionic deploy [--target docker]",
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

    ctx.logger.info(`Deploy requested → ${target}`);

    ctx.addDiagnostic(
      createDiagnostic({
        code: "IONIC_CLI_DEPLOY01",
        severity: "error",
        message:
          "@ionicfw/deploy adapters are not implemented yet (Phase 10 scaffold).",
        hint: `Target "${target}" is valid. Re-run after deploy adapters land — see docs/roadmap.md.`,
        fixes: [{ title: "Build locally first", fixId: "run-ionic-build" }],
      }),
    );

    return { exitCode: 1, diagnostics: ctx.diagnostics };
  },
};
