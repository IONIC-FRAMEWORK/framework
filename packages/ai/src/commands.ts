/**
 * CLI command contracts for `ionic ai *` — consumed later by @ionicfw/cli.
 */

import type { AiClient } from "./client.js";
import { createAssistant } from "./assistant.js";
import { aiNotImplemented } from "./errors.js";

export type AiCliCommand =
  | "generate"
  | "explain"
  | "fix"
  | "optimize"
  | "test";

export interface AiCliContext {
  readonly client: AiClient;
  readonly cwd: string;
  readonly fileAllowlist: readonly string[];
}

export interface AiCliCommandDef {
  readonly name: AiCliCommand;
  readonly description: string;
  run(args: readonly string[], ctx: AiCliContext): Promise<string>;
}

function readArg(args: readonly string[], index: number, fallback = ""): string {
  return args[index] ?? fallback;
}

export const AI_CLI_COMMANDS: readonly AiCliCommandDef[] = [
  {
    name: "generate",
    description: "Generate code or content from a prompt",
    async run(args, ctx) {
      const prompt = args.join(" ").trim();
      if (!prompt) aiNotImplemented("commands.generate.missing-prompt");
      const assistant = createAssistant(ctx.client);
      return assistant.generate(prompt);
    },
  },
  {
    name: "explain",
    description: "Explain a code snippet or file path argument",
    async run(args, ctx) {
      const code = readArg(args, 0);
      if (!code) aiNotImplemented("commands.explain.missing-code");
      // TODO(Phase 11): resolve path against fileAllowlist
      void ctx.fileAllowlist;
      return createAssistant(ctx.client).explain(code);
    },
  },
  {
    name: "fix",
    description: "Suggest a fix for an issue + code",
    async run(args, ctx) {
      const issue = readArg(args, 0);
      const code = readArg(args, 1);
      if (!issue || !code) aiNotImplemented("commands.fix.missing-args");
      return createAssistant(ctx.client).fix(code, issue);
    },
  },
  {
    name: "optimize",
    description: "Optimize a code snippet",
    async run(args, ctx) {
      const code = readArg(args, 0);
      if (!code) aiNotImplemented("commands.optimize.missing-code");
      return createAssistant(ctx.client).optimize(code);
    },
  },
  {
    name: "test",
    description: "Generate tests for a code snippet",
    async run(args, ctx) {
      const code = readArg(args, 0);
      if (!code) aiNotImplemented("commands.test.missing-code");
      return createAssistant(ctx.client).test(code);
    },
  },
];

export function getAiCliCommand(
  name: string,
): AiCliCommandDef | undefined {
  return AI_CLI_COMMANDS.find((c) => c.name === name);
}
