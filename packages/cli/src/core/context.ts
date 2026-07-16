import type { Diagnostic } from "@ionicfw/shared";
import type { CliContext, GlobalFlags, IonicConfig } from "./types.js";
import type { Logger } from "../logging/logger.js";

export function createContext(input: {
  cwd: string;
  args: readonly string[];
  positional: readonly string[];
  flags: GlobalFlags & Record<string, string | boolean>;
  config: IonicConfig;
  logger: Logger;
  seedDiagnostics?: readonly Diagnostic[];
}): CliContext {
  const diagnostics: Diagnostic[] = [...(input.seedDiagnostics ?? [])];

  return {
    cwd: input.cwd,
    args: input.args,
    positional: input.positional,
    flags: input.flags,
    config: input.config,
    logger: input.logger,
    diagnostics,
    yes: input.flags.yes,
    verbose: input.flags.verbose,
    addDiagnostic(diagnostic) {
      diagnostics.push(diagnostic);
    },
  };
}
