/**
 * Universal AI client — generate / chat / complete / analyze / stream.
 */

import { resolveAiConfig } from "./config.js";
import { aiNotImplemented } from "./errors.js";
import {
  createProvider,
  type AiProvider,
} from "./providers/index.js";
import type {
  AiAnalyzeOptions,
  AiAnalyzeResult,
  AiChatOptions,
  AiChatResult,
  AiClientOptions,
  AiCompleteOptions,
  AiGenerateOptions,
  AiGenerateResult,
  AiStreamChunk,
} from "./types.js";

export interface AiClient {
  readonly provider: AiProvider;
  generate(options: AiGenerateOptions): Promise<AiGenerateResult>;
  chat(options: AiChatOptions): Promise<AiChatResult>;
  complete(options: AiCompleteOptions): Promise<AiGenerateResult>;
  analyze(options: AiAnalyzeOptions): Promise<AiAnalyzeResult>;
  stream(options: AiGenerateOptions): AsyncIterable<AiStreamChunk>;
  /** CLI bridge — wired in Phase 11 */
  runCommand(command: string, args?: readonly string[]): Promise<string>;
}

/**
 * Create an AI client. Pass an injected provider to avoid stubs.
 */
export function createAi(options: AiClientOptions = {}): AiClient {
  const config = resolveAiConfig(options.config ?? {});
  const provider = options.provider ?? createProvider(config.provider);

  return {
    provider,

    generate(gen) {
      return provider.generate({
        ...gen,
        model: gen.model ?? config.model,
        temperature: gen.temperature ?? config.temperature,
      });
    },

    async chat(chatOpts) {
      const chat = provider.chat;
      if (!chat) {
        aiNotImplemented(`provider.${provider.name}.chat`);
      }
      return chat({
        ...chatOpts,
        model: chatOpts.model ?? config.model,
        temperature: chatOpts.temperature ?? config.temperature,
      });
    },

    async complete(completeOpts) {
      if (provider.complete) {
        return provider.complete({
          ...completeOpts,
          model: completeOpts.model ?? config.model,
          temperature: completeOpts.temperature ?? config.temperature,
        });
      }
      // Fallback: map complete → generate
      return provider.generate({
        prompt: completeOpts.prompt,
        model: completeOpts.model ?? config.model,
        temperature: completeOpts.temperature ?? config.temperature,
        ...(completeOpts.maxTokens !== undefined
          ? { maxTokens: completeOpts.maxTokens }
          : {}),
      });
    },

    async analyze(analyzeOpts) {
      // TODO(Phase 11): structured analysis schema
      const result = await provider.generate({
        prompt: [
          analyzeOpts.task ?? "Analyze the following input.",
          "",
          analyzeOpts.input,
        ].join("\n"),
        model: analyzeOpts.model ?? config.model,
        temperature: config.temperature,
      });
      return {
        summary: result.text,
        findings: [],
        provider: result.provider,
        model: result.model,
      };
    },

    stream(gen) {
      const streamFn = provider.stream;
      if (!streamFn) {
        aiNotImplemented(`provider.${provider.name}.stream`);
      }
      return streamFn({
        ...gen,
        model: gen.model ?? config.model,
        temperature: gen.temperature ?? config.temperature,
      });
    },

    async runCommand(_command: string, _args?: readonly string[]) {
      // TODO(Phase 11): dispatch AI_CLI_COMMANDS
      aiNotImplemented("ai.runCommand");
    },
  };
}

/**
 * Default singleton using stub openai provider (throws on use).
 * Inject a real provider via createAi({ provider }) or registerProvider.
 */
export const ai: AiClient = createAi();

/** Alias matching early stub naming */
export const createAiClient = createAi;
