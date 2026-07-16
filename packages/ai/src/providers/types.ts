/**
 * AiProvider contract — swap vendors without changing framework core.
 */

import type {
  AiChatOptions,
  AiChatResult,
  AiCompleteOptions,
  AiGenerateOptions,
  AiGenerateResult,
  AiProviderName,
  AiStreamChunk,
} from "../types.js";

export interface AiProvider {
  readonly name: AiProviderName;
  generate(options: AiGenerateOptions): Promise<AiGenerateResult>;
  chat?(options: AiChatOptions): Promise<AiChatResult>;
  complete?(options: AiCompleteOptions): Promise<AiGenerateResult>;
  stream?(options: AiGenerateOptions): AsyncIterable<AiStreamChunk>;
}
