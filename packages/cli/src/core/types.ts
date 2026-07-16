/**
 * Core CLI types — orchestrator contracts (Phase 2).
 */

import type { Diagnostic } from "@ionicfw/shared";
import type { Logger } from "../logging/logger.js";

export type CliCommandName =
  | "create"
  | "dev"
  | "build"
  | "test"
  | "lint"
  | "deploy"
  | "doctor"
  | "upgrade"
  | "benchmark"
  | "install"
  | "help";

/** @deprecated Use CliCommandName */
export type CliCommand = CliCommandName;

export interface GlobalFlags {
  readonly help: boolean;
  readonly version: boolean;
  readonly cwd: string;
  readonly verbose: boolean;
  readonly yes: boolean;
  /** Quiet: errors only */
  readonly quiet: boolean;
}

export interface ParsedArgv {
  readonly command: CliCommandName | undefined;
  readonly positional: readonly string[];
  readonly flags: GlobalFlags & Record<string, string | boolean>;
  readonly raw: readonly string[];
}

export interface IonicConfig {
  readonly appDir: string;
  readonly server: {
    readonly port: number;
    readonly hostname: string;
  };
  readonly plugins: readonly string[];
}

export const DEFAULT_IONIC_CONFIG: IonicConfig = {
  appDir: "app",
  server: {
    port: 3000,
    hostname: "localhost",
  },
  plugins: [],
};

export interface PluginApi {
  readonly config: IonicConfig;
  readonly cwd: string;
  on(hook: HookName, handler: HookHandler): void;
  log(message: string): void;
}

export type HookName =
  | "cli:before"
  | "cli:after"
  | "build:before"
  | "build:after"
  | "server:middleware"
  | "auth:providers"
  | "deploy:targets"
  | "ai:providers";

export type HookHandler = (payload: HookPayload) => void | Promise<void>;

export interface HookPayload {
  readonly command: CliCommandName | undefined;
  readonly cwd: string;
  readonly config: IonicConfig;
}

export interface IonicPlugin {
  readonly name: string;
  setup(api: PluginApi): void | Promise<void>;
}

export interface CliContext {
  readonly cwd: string;
  readonly args: readonly string[];
  readonly positional: readonly string[];
  readonly flags: GlobalFlags & Record<string, string | boolean>;
  readonly config: IonicConfig;
  readonly logger: Logger;
  readonly diagnostics: Diagnostic[];
  readonly yes: boolean;
  readonly verbose: boolean;
  addDiagnostic(diagnostic: Diagnostic): void;
}

export interface CliResult {
  readonly exitCode: 0 | 1 | 2;
  readonly message?: string;
  readonly diagnostics: readonly Diagnostic[];
}

export interface CommandDefinition {
  readonly name: CliCommandName;
  readonly description: string;
  readonly usage?: string;
  run(ctx: CliContext): Promise<CliResult>;
}
