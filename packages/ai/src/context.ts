/**
 * Conversation / context management interfaces.
 * TODO(Phase 11): token-aware trimming + persistence.
 */

import type { AiMessage } from "./types.js";

export interface AiContext {
  readonly system?: string;
  readonly messages: readonly AiMessage[];
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface ConversationBuffer {
  get(): AiContext;
  append(message: AiMessage): void;
  clear(): void;
  setSystem(system: string): void;
}

/**
 * In-memory conversation buffer (no LLM calls).
 */
export function createConversationBuffer(
  initial?: Partial<AiContext>,
): ConversationBuffer {
  let system = initial?.system;
  const messages: AiMessage[] = initial?.messages ? [...initial.messages] : [];
  const metadata = initial?.metadata;

  return {
    get() {
      return {
        ...(system !== undefined ? { system } : {}),
        messages: [...messages],
        ...(metadata !== undefined ? { metadata } : {}),
      };
    },
    append(message: AiMessage) {
      messages.push(message);
    },
    clear() {
      messages.length = 0;
    },
    setSystem(next: string) {
      system = next;
    },
  };
}
