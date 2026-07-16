import { createDiagnostic, type Diagnostic } from "@ionicfw/shared";
import type { CliCommandName, GlobalFlags, ParsedArgv } from "./types.js";

const COMMANDS = new Set<CliCommandName>([
  "create",
  "dev",
  "build",
  "test",
  "lint",
  "deploy",
  "doctor",
  "upgrade",
  "benchmark",
  "install",
  "help",
]);

export function parseArgv(argv: readonly string[]): ParsedArgv {
  const raw = [...argv];
  const positional: string[] = [];
  const flagMap: Record<string, string | boolean> = {};

  let help = false;
  let version = false;
  let verbose = false;
  let yes = false;
  let quiet = false;
  let cwd = process.cwd();
  let command: CliCommandName | undefined;

  for (let i = 0; i < raw.length; i++) {
    const token = raw[i]!;

    if (token === "--") {
      positional.push(...raw.slice(i + 1));
      break;
    }

    if (token === "-h" || token === "--help") {
      help = true;
      continue;
    }
    if (token === "-v" || token === "--version") {
      version = true;
      continue;
    }
    if (token === "--verbose") {
      verbose = true;
      continue;
    }
    if (token === "-y" || token === "--yes") {
      yes = true;
      continue;
    }
    if (token === "-q" || token === "--quiet") {
      quiet = true;
      continue;
    }
    if (token === "--cwd") {
      const next = raw[++i];
      if (!next) {
        throw parseError("Missing value for --cwd");
      }
      cwd = next;
      continue;
    }
    if (token.startsWith("--cwd=")) {
      cwd = token.slice("--cwd=".length);
      continue;
    }
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      if (eq !== -1) {
        const key = token.slice(2, eq);
        flagMap[key] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = raw[i + 1];
        if (next && !next.startsWith("-")) {
          flagMap[key] = next;
          i++;
        } else {
          flagMap[key] = true;
        }
      }
      continue;
    }
    if (token.startsWith("-") && token.length === 2) {
      flagMap[token.slice(1)] = true;
      continue;
    }

    if (!command && COMMANDS.has(token as CliCommandName)) {
      command = token as CliCommandName;
      continue;
    }

    positional.push(token);
  }

  if (flagMap["help"] === true) help = true;
  if (flagMap["version"] === true) version = true;

  const flags: GlobalFlags & Record<string, string | boolean> = {
    help,
    version,
    cwd,
    verbose,
    yes,
    quiet,
    ...flagMap,
  };

  return { command, positional, flags, raw };
}

function parseError(message: string): Error {
  return Object.assign(new Error(message), { code: "IONIC_CLI_PARSE" });
}

export function isKnownCommand(name: string): name is CliCommandName {
  return COMMANDS.has(name as CliCommandName);
}

export function unknownCommandDiagnostic(name: string): Diagnostic {
  return createDiagnostic({
    code: "IONIC_CLI001",
    severity: "error",
    message: `Unknown command "${name}"`,
    hint: "Run `ionic --help` to see available commands.",
    fixes: [{ title: "Show help", fixId: "cli-help" }],
  });
}
