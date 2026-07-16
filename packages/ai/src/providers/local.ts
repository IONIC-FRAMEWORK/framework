/**
 * Local models provider stub (Ollama / llama.cpp / etc.) — no SDK.
 * TODO(Phase 11): HTTP to IONIC_LOCAL_AI_URL or similar.
 */

import { aiNotImplemented } from "../errors.js";
import type {
  AiChatOptions,
  AiChatResult,
  AiCompleteOptions,
  AiGenerateOptions,
  AiGenerateResult,
  AiStreamChunk,
} from "../types.js";
import type { AiProvider } from "./types.js";

export const localProvider: AiProvider = {
  name: "local",
  async generate(_options: AiGenerateOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.local.generate");
  },
  async chat(_options: AiChatOptions): Promise<AiChatResult> {
    aiNotImplemented("providers.local.chat");
  },
  async complete(_options: AiCompleteOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.local.complete");
  },
  async *stream(_options: AiGenerateOptions): AsyncIterable<AiStreamChunk> {
    aiNotImplemented("providers.local.stream");
  },
};
