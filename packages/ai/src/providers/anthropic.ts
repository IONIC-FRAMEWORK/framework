/**
 * Anthropic provider stub — no SDK.
 * TODO(Phase 11): wire Anthropic Messages API via ANTHROPIC_API_KEY.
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

export const anthropicProvider: AiProvider = {
  name: "anthropic",
  async generate(_options: AiGenerateOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.anthropic.generate");
  },
  async chat(_options: AiChatOptions): Promise<AiChatResult> {
    aiNotImplemented("providers.anthropic.chat");
  },
  async complete(_options: AiCompleteOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.anthropic.complete");
  },
  async *stream(_options: AiGenerateOptions): AsyncIterable<AiStreamChunk> {
    aiNotImplemented("providers.anthropic.stream");
  },
};
