/**
 * OpenAI provider stub — no SDK.
 * TODO(Phase 11): wire official OpenAI API via env OPENAI_API_KEY.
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

export const openaiProvider: AiProvider = {
  name: "openai",
  async generate(_options: AiGenerateOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.openai.generate");
  },
  async chat(_options: AiChatOptions): Promise<AiChatResult> {
    aiNotImplemented("providers.openai.chat");
  },
  async complete(_options: AiCompleteOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.openai.complete");
  },
  async *stream(_options: AiGenerateOptions): AsyncIterable<AiStreamChunk> {
    aiNotImplemented("providers.openai.stream");
  },
};
