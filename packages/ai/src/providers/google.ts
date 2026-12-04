/**
 * Google Gemini provider stub — no SDK.
 * TODO(Phase 11): wire Gemini API via GOOGLE_API_KEY.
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

export const googleProvider: AiProvider = {
  name: "google",
  async generate(_options: AiGenerateOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.google.generate");
  },
  async chat(_options: AiChatOptions): Promise<AiChatResult> {
    aiNotImplemented("providers.google.chat");
  },
  async complete(_options: AiCompleteOptions): Promise<AiGenerateResult> {
    aiNotImplemented("providers.google.complete");
  },
  // eslint-disable-next-line require-yield
  async *stream(_options: AiGenerateOptions): AsyncIterable<AiStreamChunk> {
    aiNotImplemented("providers.google.stream");
  },
};
