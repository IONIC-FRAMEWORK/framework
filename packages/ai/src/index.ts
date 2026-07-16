/**
 * @ionicfw/ai — pluggable AI providers (Phase 11)
 */

import { notImplemented } from "@ionicfw/shared";

export type AiProviderName = "openai" | "anthropic" | "google" | "local";

export interface AiMessage {
  readonly role: "system" | "user" | "assistant";
  readonly content: string;
}

export interface AiGenerateOptions {
  readonly prompt: string;
  readonly system?: string;
  readonly model?: string;
}

export interface AiGenerateResult {
  readonly text: string;
  readonly provider: AiProviderName;
  readonly model: string;
}

export interface AiProvider {
  readonly name: AiProviderName;
  generate(options: AiGenerateOptions): Promise<AiGenerateResult>;
}

export interface AiClient {
  readonly provider: AiProvider;
  generate(options: AiGenerateOptions): Promise<AiGenerateResult>;
  /** CLI command surface — implemented in Phase 11 */
  runCommand(command: string, args: readonly string[]): Promise<string>;
}

export interface AiClientOptions {
  readonly provider: AiProvider;
}

/**
 * Create an AI client from a provider plugin.
 * @throws Phase 11 — full command set not implemented yet
 */
export function createAiClient(options: AiClientOptions): AiClient {
  return {
    provider: options.provider,
    generate(gen) {
      return options.provider.generate(gen);
    },
    async runCommand() {
      notImplemented("ai.runCommand", "Phase 11");
    },
  };
}

/**
 * Register a custom provider (factory helper for plugins).
 */
export function defineAiProvider(provider: AiProvider): AiProvider {
  return provider;
}
