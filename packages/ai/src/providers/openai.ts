/**
 * OpenAI-compatible provider — Chat Completions over plain fetch (no SDK).
 * Works with OpenAI and any server exposing the same API (Ollama, llama.cpp, vLLM, ...).
 */

import type { AiProviderName } from "../types.js";
import type {
  AiChatOptions,
  AiChatResult,
  AiCompleteOptions,
  AiGenerateOptions,
  AiGenerateResult,
  AiMessage,
  AiStreamChunk,
} from "../types.js";
import { postJson, resolveKey, sseData, type ProviderHttpOptions } from "./http.js";
import type { AiProvider } from "./types.js";

export interface OpenAiCompatibleOptions extends ProviderHttpOptions {
  readonly name?: AiProviderName;
  readonly defaultModel?: string;
  /** Local servers usually need no key. Default true for "openai", false otherwise. */
  readonly requireKey?: boolean;
}

interface ChatResponse {
  model?: string;
  choices?: { message?: { content?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

const toWire = (messages: readonly AiMessage[]) =>
  messages.filter((m) => m.role !== "tool").map((m) => ({ role: m.role, content: m.content }));

export function createOpenAiCompatibleProvider(options: OpenAiCompatibleOptions = {}): AiProvider {
  const name = options.name ?? "openai";
  const base = (options.baseUrl ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const defaultModel = options.defaultModel ?? "gpt-4o-mini";
  const requireKey = options.requireKey ?? name === "openai";

  const send = (
    messages: readonly AiMessage[],
    o: {
      model?: string | undefined;
      temperature?: number | undefined;
      maxTokens?: number | undefined;
    },
    stream: boolean,
  ) => {
    const key = resolveKey(
      options,
      name === "openai" ? "OPENAI_API_KEY" : "IONIC_LOCAL_AI_KEY",
      requireKey,
    );
    return postJson(
      `${base}/chat/completions`,
      key ? { authorization: `Bearer ${key}` } : {},
      {
        model: o.model && o.model !== "default" ? o.model : defaultModel,
        messages: toWire(messages),
        ...(o.temperature !== undefined ? { temperature: o.temperature } : {}),
        ...(o.maxTokens !== undefined ? { max_tokens: o.maxTokens } : {}),
        ...(stream ? { stream: true } : {}),
      },
      options,
    );
  };

  const asMessages = (o: AiGenerateOptions): AiMessage[] => [
    ...(o.system ? [{ role: "system" as const, content: o.system }] : []),
    { role: "user" as const, content: o.prompt },
  ];

  const provider: AiProvider = {
    name,
    async generate(o: AiGenerateOptions): Promise<AiGenerateResult> {
      const json = (await (await send(asMessages(o), o, false)).json()) as ChatResponse;
      return {
        text: json.choices?.[0]?.message?.content ?? "",
        provider: name,
        model: json.model ?? o.model ?? defaultModel,
        ...(json.usage
          ? {
              usage: {
                ...(json.usage.prompt_tokens !== undefined
                  ? { promptTokens: json.usage.prompt_tokens }
                  : {}),
                ...(json.usage.completion_tokens !== undefined
                  ? { completionTokens: json.usage.completion_tokens }
                  : {}),
              },
            }
          : {}),
      };
    },
    async chat(o: AiChatOptions): Promise<AiChatResult> {
      const json = (await (await send(o.messages, o, false)).json()) as ChatResponse;
      return {
        message: { role: "assistant", content: json.choices?.[0]?.message?.content ?? "" },
        provider: name,
        model: json.model ?? o.model ?? defaultModel,
      };
    },
    complete(o: AiCompleteOptions): Promise<AiGenerateResult> {
      return provider.generate(o);
    },
    async *stream(o: AiGenerateOptions): AsyncIterable<AiStreamChunk> {
      const res = await send(asMessages(o), o, true);
      for await (const data of sseData(res)) {
        if (data === "[DONE]") break;
        try {
          const text = (JSON.parse(data) as { choices?: { delta?: { content?: string } }[] })
            .choices?.[0]?.delta?.content;
          if (text) yield { type: "text", text };
        } catch {
          /* ignore keep-alives / malformed frames */
        }
      }
      yield { type: "done" };
    },
  };
  return provider;
}

export const openaiProvider: AiProvider = createOpenAiCompatibleProvider();
