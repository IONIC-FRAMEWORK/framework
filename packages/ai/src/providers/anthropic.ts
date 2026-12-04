/**
 * Anthropic provider — Messages API over plain fetch (no SDK).
 * Text generation, chat and streaming. Tool use is not mapped yet.
 */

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

export const ANTHROPIC_DEFAULT_MODEL = "claude-sonnet-5-5";
const API_VERSION = "2023-06-01";

interface AnthropicResponse {
  content?: { type: string; text?: string }[];
  model?: string;
  usage?: { input_tokens?: number; output_tokens?: number };
}

function split(messages: readonly AiMessage[]): {
  system?: string;
  messages: { role: string; content: string }[];
} {
  const system = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");
  const rest = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role, content: m.content }));
  return { ...(system ? { system } : {}), messages: rest };
}

export function createAnthropicProvider(options: ProviderHttpOptions = {}): AiProvider {
  const base = (options.baseUrl ?? "https://api.anthropic.com").replace(/\/$/, "");

  const headers = () => ({
    "x-api-key": resolveKey(options, "ANTHROPIC_API_KEY")!,
    "anthropic-version": API_VERSION,
  });

  const request = (
    body: { system?: string; messages: { role: string; content: string }[] },
    o: {
      model?: string | undefined;
      temperature?: number | undefined;
      maxTokens?: number | undefined;
    },
    stream: boolean,
  ) =>
    postJson(
      `${base}/v1/messages`,
      headers(),
      {
        model: o.model && o.model !== "default" ? o.model : ANTHROPIC_DEFAULT_MODEL,
        max_tokens: o.maxTokens ?? 1024,
        ...(o.temperature !== undefined ? { temperature: o.temperature } : {}),
        ...body,
        ...(stream ? { stream: true } : {}),
      },
      options,
    );

  const toResult = (json: AnthropicResponse, model: string) => ({
    text: (json.content ?? [])
      .filter((c) => c.type === "text")
      .map((c) => c.text ?? "")
      .join(""),
    provider: "anthropic" as const,
    model: json.model ?? model,
    ...(json.usage
      ? {
          usage: {
            ...(json.usage.input_tokens !== undefined
              ? { promptTokens: json.usage.input_tokens }
              : {}),
            ...(json.usage.output_tokens !== undefined
              ? { completionTokens: json.usage.output_tokens }
              : {}),
          },
        }
      : {}),
  });

  const provider: AiProvider = {
    name: "anthropic",
    async generate(o: AiGenerateOptions): Promise<AiGenerateResult> {
      const res = await request(
        {
          ...(o.system ? { system: o.system } : {}),
          messages: [{ role: "user", content: o.prompt }],
        },
        o,
        false,
      );
      return toResult((await res.json()) as AnthropicResponse, o.model ?? ANTHROPIC_DEFAULT_MODEL);
    },
    async chat(o: AiChatOptions): Promise<AiChatResult> {
      const res = await request(split(o.messages), o, false);
      const r = toResult(
        (await res.json()) as AnthropicResponse,
        o.model ?? ANTHROPIC_DEFAULT_MODEL,
      );
      return {
        message: { role: "assistant", content: r.text },
        provider: "anthropic",
        model: r.model,
      };
    },
    complete(o: AiCompleteOptions): Promise<AiGenerateResult> {
      return provider.generate(o);
    },
    async *stream(o: AiGenerateOptions): AsyncIterable<AiStreamChunk> {
      const res = await request(
        {
          ...(o.system ? { system: o.system } : {}),
          messages: [{ role: "user", content: o.prompt }],
        },
        o,
        true,
      );
      for await (const data of sseData(res)) {
        let evt: {
          type?: string;
          delta?: { type?: string; text?: string };
          error?: { message?: string };
        };
        try {
          evt = JSON.parse(data);
        } catch {
          continue;
        }
        if (
          evt.type === "content_block_delta" &&
          evt.delta?.type === "text_delta" &&
          evt.delta.text
        ) {
          yield { type: "text", text: evt.delta.text };
        } else if (evt.type === "error") {
          yield { type: "error", error: evt.error?.message ?? "stream error" };
          return;
        } else if (evt.type === "message_stop") {
          break;
        }
      }
      yield { type: "done" };
    },
  };
  return provider;
}

/** Default instance: reads ANTHROPIC_API_KEY lazily on first request. */
export const anthropicProvider: AiProvider = createAnthropicProvider();
