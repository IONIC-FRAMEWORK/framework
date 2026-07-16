import {
  CURRENT_VERSION,
  FRAMEWORK_NAME,
  createDiagnostic,
} from "@ionicfw/shared";
import { parseArgv, unknownCommandDiagnostic } from "./argv.js";
import { loadConfig } from "./config.js";
import { createContext } from "./context.js";
import { CliError, isCliError } from "./errors.js";
import { createCorePlugin, PluginHost } from "./plugins.js";
import type { CommandRegistry } from "./registry.js";
import type { CliResult } from "./types.js";
import {
  exitCodeFromDiagnostics,
  printDiagnostics,
} from "../diagnostics/printer.js";
import { createLogger } from "../logging/logger.js";
import { getCliHelp } from "../commands/help.js";

export interface RunCliOptions {
  readonly argv?: readonly string[];
  /** Override cwd (tests) */
  readonly cwd?: string;
  readonly registry: CommandRegistry;
}

/**
 * Main CLI entry: parse → config → plugins → command → diagnostics → exit code.
 */
export async function runCli(options: RunCliOptions): Promise<CliResult> {
  const argv = options.argv ?? process.argv.slice(2);
  let parsed;
  try {
    parsed = parseArgv(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const logger = createLogger();
    logger.error(message);
    return {
      exitCode: 1,
      message,
      diagnostics: [
        createDiagnostic({
          code: "IONIC_CLI_PARSE",
          message,
          severity: "error",
        }),
      ],
    };
  }

  const cwd = options.cwd ?? parsed.flags.cwd;
  const logger = createLogger({
    verbose: parsed.flags.verbose,
    quiet: parsed.flags.quiet,
  });

  if (parsed.flags.version) {
    logger.plain(`${FRAMEWORK_NAME} CLI v${CURRENT_VERSION}`);
    return { exitCode: 0, diagnostics: [] };
  }

  if (parsed.flags.help || parsed.command === "help" || !parsed.command) {
    if (!parsed.command && !parsed.flags.help && parsed.positional[0]) {
      const unknown = parsed.positional[0]!;
      const diagnostic = unknownCommandDiagnostic(unknown);
      printDiagnostics([diagnostic], logger);
      logger.plain("");
      logger.plain(getCliHelp(options.registry));
      return { exitCode: 1, diagnostics: [diagnostic] };
    }
    logger.plain(getCliHelp(options.registry));
    return { exitCode: 0, diagnostics: [] };
  }

  const { config, diagnostics: configDiagnostics } = loadConfig(cwd);
  const ctx = createContext({
    cwd,
    args: argv,
    positional: parsed.positional,
    flags: parsed.flags,
    config,
    logger,
    seedDiagnostics: configDiagnostics,
  });

  if (exitCodeFromDiagnostics(configDiagnostics) === 1) {
    printDiagnostics(ctx.diagnostics, logger);
    return { exitCode: 1, diagnostics: ctx.diagnostics };
  }

  const command = options.registry.get(parsed.command);
  if (!command) {
    const diagnostic = unknownCommandDiagnostic(parsed.command);
    ctx.addDiagnostic(diagnostic);
    printDiagnostics(ctx.diagnostics, logger);
    logger.plain("");
    logger.plain(getCliHelp(options.registry));
    return { exitCode: 1, diagnostics: ctx.diagnostics };
  }

  const host = new PluginHost(cwd, config, logger);
  host.register(createCorePlugin());
  await host.setupAll();

  const payload = {
    command: parsed.command,
    cwd,
    config,
  };

  try {
    await host.emit("cli:before", payload);
    const result = await command.run(ctx);
    await host.emit("cli:after", payload);

    const diagnostics = result.diagnostics;
    printDiagnostics(diagnostics, logger);

    const exitCode =
      result.exitCode !== 0
        ? result.exitCode
        : exitCodeFromDiagnostics(diagnostics);

    return {
      exitCode,
      ...(result.message !== undefined ? { message: result.message } : {}),
      diagnostics,
    };
  } catch (error) {
    if (isCliError(error)) {
      for (const d of error.diagnostics) ctx.addDiagnostic(d);
      ctx.addDiagnostic(
        createDiagnostic({
          code: error.code,
          message: error.message,
          severity: "error",
        }),
      );
      printDiagnostics(ctx.diagnostics, logger);
      return {
        exitCode: error.exitCode,
        message: error.message,
        diagnostics: ctx.diagnostics,
      };
    }

    const message =
      error instanceof Error ? error.message : `Unexpected error: ${String(error)}`;
    logger.error(message);
    if (parsed.flags.verbose && error instanceof Error && error.stack) {
      logger.debug(error.stack);
    }
    const diagnostic = createDiagnostic({
      code: "IONIC_CLI500",
      message,
      severity: "error",
      hint: "Re-run with --verbose for stack traces.",
    });
    return { exitCode: 2, message, diagnostics: [diagnostic] };
  }
}

export { CliError };
