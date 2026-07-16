/**
 * Tool calling types — provider-agnostic.
 * TODO(Phase 11): tool loop execution against allowlisted actions.
 */

export interface ToolParameterSchema {
  readonly type: "object" | "string" | "number" | "boolean" | "array";
  readonly properties?: Readonly<Record<string, ToolParameterSchema>>;
  readonly required?: readonly string[];
  readonly description?: string;
  readonly items?: ToolParameterSchema;
}

export interface ToolDefinition {
  readonly name: string;
  readonly description: string;
  readonly parameters?: ToolParameterSchema;
}

export interface ToolCall {
  readonly id: string;
  readonly name: string;
  readonly arguments: Readonly<Record<string, unknown>>;
}

export interface ToolResult {
  readonly toolCallId: string;
  readonly content: string;
  readonly isError?: boolean;
}
