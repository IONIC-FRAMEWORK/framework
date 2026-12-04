/**
 * Local models provider — any OpenAI-compatible server (Ollama, llama.cpp, vLLM, LM Studio).
 * Base URL: IONIC_LOCAL_AI_URL (default http://localhost:11434/v1, Ollama's default).
 */

import { createOpenAiCompatibleProvider, type OpenAiCompatibleOptions } from "./openai.js";
import type { AiProvider } from "./types.js";

export function createLocalProvider(options: OpenAiCompatibleOptions = {}): AiProvider {
  return createOpenAiCompatibleProvider({
    ...options,
    name: "local",
    baseUrl: options.baseUrl ?? process.env["IONIC_LOCAL_AI_URL"] ?? "http://localhost:11434/v1",
    defaultModel: options.defaultModel ?? "llama3.2",
    requireKey: false,
  });
}

export const localProvider: AiProvider = createLocalProvider();
