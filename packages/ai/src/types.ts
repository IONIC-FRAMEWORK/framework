/**
 * AI public types — Phase 11 scaffold (no vendor SDKs).
 */

export type AiProviderName = "openai" | "anthropic" | "google" | "local";

export type AiMessageRole = "system" | "user" | "assistant" | "tool";

export interface AiMessage {
  readonly role: AiMessageRole;
  readonly content: string;
  readonly name?: string;
  readonly toolCallId?: string;
}

export interface AiGenerateOptions {
  readonly prompt: string;
  readonly system?: string;
  readonly model?: string;
  readonly temperature?: number;
  readonly maxTokens?: number;
  readonly tools?: readonly import("./tools.js").ToolDefinition[];
}

export interface AiGenerateResult {
  readonly text: string;
  readonly provider: AiProviderName;
  readonly model: string;
  readonly toolCalls?: readonly import("./tools.js").ToolCall[];
  readonly usage?: {
    readonly promptTokens?: number;
    readonly completionTokens?: number;
  };
}

export interface AiChatOptions {
  readonly messages: readonly AiMessage[];
  readonly model?: string;
  readonly temperature?: number;
  readonly maxTokens?: number;
  readonly tools?: readonly import("./tools.js").ToolDefinition[];
}

export interface AiChatResult {
  readonly message: AiMessage;
  readonly provider: AiProviderName;
  readonly model: string;
  readonly toolCalls?: readonly import("./tools.js").ToolCall[];
}

export interface AiCompleteOptions {
  readonly prompt: string;
  readonly model?: string;
  readonly temperature?: number;
  readonly maxTokens?: number;
}

export interface AiAnalyzeOptions {
  readonly input: string;
  readonly task?: string;
  readonly model?: string;
}

export interface AiAnalyzeResult {
  readonly summary: string;
  readonly findings: readonly string[];
  readonly provider: AiProviderName;
  readonly model: string;
}

export interface AiStreamChunk {
  readonly type: "text" | "tool_call" | "done" | "error";
  readonly text?: string;
  readonly toolCall?: import("./tools.js").ToolCall;
  readonly error?: string;
}

export interface AiConfig {
  readonly provider?: AiProviderName;
  readonly model?: string;
  readonly temperature?: number;
  /** Env var *name* for the API key — never hardcode secrets */
  readonly apiKeyEnv?: string;
  /** Scoped file paths the assistant may read/write */
  readonly fileAllowlist?: readonly string[];
}

export interface AiClientOptions {
  readonly provider?: import("./providers/types.js").AiProvider;
  readonly config?: AiConfig;
}
