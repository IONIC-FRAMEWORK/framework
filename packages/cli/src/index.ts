/**
 * @ionicfw/cli — IONIC Framework command-line orchestrator
 */

export type {
  CliCommand,
  CliCommandName,
  CliContext,
  CliResult,
  CommandDefinition,
  GlobalFlags,
  IonicConfig,
  IonicPlugin,
  HookName,
  ParsedArgv,
} from "./core/types.js";
export { DEFAULT_IONIC_CONFIG } from "./core/types.js";

export { runCli } from "./core/runner.js";
export { parseArgv, isKnownCommand } from "./core/argv.js";
export { createRegistry, CommandRegistry } from "./core/registry.js";
export { createDefaultRegistry } from "./commands/index.js";
export { loadConfig } from "./core/config.js";
export { CliError, isCliError } from "./core/errors.js";
export { createLogger, Logger } from "./logging/logger.js";
export { getCliHelp, getCliHelp as help } from "./commands/help.js";
export { printDiagnostics } from "./diagnostics/printer.js";
export { PluginHost, createCorePlugin } from "./core/plugins.js";
