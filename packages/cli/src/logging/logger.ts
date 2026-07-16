export type LogLevel = "debug" | "info" | "warn" | "error" | "success";

export interface LoggerOptions {
  readonly verbose?: boolean;
  readonly quiet?: boolean;
  readonly colors?: boolean;
}

const ANSI = {
  reset: "\u001b[0m",
  dim: "\u001b[2m",
  bold: "\u001b[1m",
  red: "\u001b[31m",
  green: "\u001b[32m",
  yellow: "\u001b[33m",
  cyan: "\u001b[36m",
  magenta: "\u001b[35m",
} as const;

function supportsColor(force?: boolean): boolean {
  if (force === false) return false;
  if (force === true) return true;
  if (process.env["NO_COLOR"]) return false;
  return Boolean(process.stdout.isTTY);
}

export class Logger {
  private readonly verbose: boolean;
  private readonly quiet: boolean;
  private readonly color: boolean;

  constructor(options: LoggerOptions = {}) {
    this.verbose = options.verbose ?? false;
    this.quiet = options.quiet ?? false;
    this.color = supportsColor(options.colors);
  }

  debug(message: string): void {
    if (!this.verbose || this.quiet) return;
    this.write("debug", message, ANSI.dim);
  }

  info(message: string): void {
    if (this.quiet) return;
    this.write("info", message, ANSI.cyan);
  }

  success(message: string): void {
    if (this.quiet) return;
    this.write("success", message, ANSI.green);
  }

  warn(message: string): void {
    this.write("warn", message, ANSI.yellow);
  }

  error(message: string): void {
    this.write("error", message, ANSI.red, process.stderr);
  }

  plain(message: string): void {
    if (this.quiet) return;
    process.stdout.write(`${message}\n`);
  }

  private write(
    level: LogLevel,
    message: string,
    color: string,
    stream: NodeJS.WritableStream = process.stdout,
  ): void {
    const tag = this.paint(`[ionic:${level}]`, color);
    stream.write(`${tag} ${message}\n`);
  }

  private paint(text: string, color: string): string {
    if (!this.color) return text;
    return `${color}${text}${ANSI.reset}`;
  }
}

export function createLogger(options?: LoggerOptions): Logger {
  return new Logger(options);
}
