/**
 * @ionicfw/ai — universal AI integration layer (Phase 11 scaffold).
 *
 * No vendor SDKs hardcoded. Inject providers via defineAiProvider / createAi.
 */

export type {
  AiProviderName,
  AiMessageRole,
  AiMessage,
  AiGenerateOptions,
  AiGenerateResult,
  AiChatOptions,
  AiChatResult,
  AiCompleteOptions,
  AiAnalyzeOptions,
  AiAnalyzeResult,
  AiStreamChunk,
  AiConfig,
  AiClientOptions,
} from "./types.js";

export type { ToolDefinition, ToolCall, ToolResult, ToolParameterSchema } from "./tools.js";
export type { AiProvider } from "./providers/types.js";
export type { AiClient } from "./client.js";
export type { AiContext, ConversationBuffer } from "./context.js";
export type { PromptTemplate } from "./templates.js";
export type { DeveloperAssistant } from "./assistant.js";
export type { AiCliCommand, AiCliCommandDef, AiCliContext } from "./commands.js";

export { AI_NOT_IMPLEMENTED_CODE, AI_NOT_IMPLEMENTED_MESSAGE, aiNotImplemented } from "./errors.js";

export { resolveAiConfig, AI_PROVIDERS, AI_DEFAULT_KEY_ENV } from "./config.js";

export { collectStream, emptyStream } from "./streaming.js";

export { createConversationBuffer } from "./context.js";

export {
  definePromptTemplate,
  getPromptTemplate,
  renderTemplate,
  listPromptTemplates,
  clearPromptTemplates,
} from "./templates.js";

export {
  registerProvider,
  getProvider,
  createProvider,
  defineAiProvider,
  openaiProvider,
  anthropicProvider,
  googleProvider,
  localProvider,
} from "./providers/index.js";

export { createAnthropicProvider, ANTHROPIC_DEFAULT_MODEL } from "./providers/anthropic.js";
export { createOpenAiCompatibleProvider } from "./providers/openai.js";
export type { OpenAiCompatibleOptions } from "./providers/openai.js";
export { createLocalProvider } from "./providers/local.js";
export type { FetchLike, ProviderHttpOptions } from "./providers/http.js";

export { createAi, createAiClient, ai } from "./client.js";

export { createAssistant } from "./assistant.js";

export { AI_CLI_COMMANDS, getAiCliCommand } from "./commands.js";
