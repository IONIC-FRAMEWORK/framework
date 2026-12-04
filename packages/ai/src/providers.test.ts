import { describe, expect, it, vi } from "vitest";
import {
  createAnthropicProvider,
  createLocalProvider,
  createOpenAiCompatibleProvider,
  type FetchLike,
} from "./index.js";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function sse(events: string[]): Response {
  const enc = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(c) {
        for (const e of events) c.enqueue(enc.encode(e));
        c.close();
      },
    }),
    { status: 200 },
  );
}

describe("anthropic provider", () => {
  it("sends a Messages API request and parses text + usage", async () => {
    const fetchMock = vi.fn<FetchLike>(async () =>
      json({
        model: "claude-x",
        content: [{ type: "text", text: "hello" }],
        usage: { input_tokens: 3, output_tokens: 2 },
      }),
    );
    const p = createAnthropicProvider({ apiKey: "k-test", fetch: fetchMock });
    const out = await p.generate({ prompt: "hi", system: "be brief", maxTokens: 50 });
    expect(out).toMatchObject({
      text: "hello",
      provider: "anthropic",
      model: "claude-x",
      usage: { promptTokens: 3, completionTokens: 2 },
    });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.anthropic.com/v1/messages");
    const headers = init.headers as Record<string, string>;
    expect(headers["x-api-key"]).toBe("k-test");
    expect(headers["anthropic-version"]).toBeTruthy();
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      system: "be brief",
      max_tokens: 50,
      messages: [{ role: "user", content: "hi" }],
    });
  });

  it("hoists system messages out of chat history", async () => {
    const fetchMock = vi.fn<FetchLike>(async () =>
      json({ content: [{ type: "text", text: "ok" }] }),
    );
    const p = createAnthropicProvider({ apiKey: "k", fetch: fetchMock });
    const res = await p.chat!({
      messages: [
        { role: "system", content: "S" },
        { role: "user", content: "U" },
      ],
    });
    expect(res.message).toEqual({ role: "assistant", content: "ok" });
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body as string);
    expect(body.system).toBe("S");
    expect(body.messages).toEqual([{ role: "user", content: "U" }]);
  });

  it("streams text deltas", async () => {
    const fetchMock = vi.fn<FetchLike>(async () =>
      sse([
        'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hel"}}\n\n',
        'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"lo"}}\n\n',
        'data: {"type":"message_stop"}\n\n',
      ]),
    );
    const chunks: string[] = [];
    for await (const c of createAnthropicProvider({ apiKey: "k", fetch: fetchMock }).stream!({
      prompt: "x",
    })) {
      chunks.push(c.type === "text" ? c.text! : c.type);
    }
    expect(chunks).toEqual(["Hel", "lo", "done"]);
  });

  it("errors without a key and never leaks the key in HTTP errors", async () => {
    const saved = process.env["ANTHROPIC_API_KEY"];
    delete process.env["ANTHROPIC_API_KEY"];
    try {
      await expect(
        createAnthropicProvider({ fetch: vi.fn() }).generate({ prompt: "x" }),
      ).rejects.toMatchObject({
        code: "IONIC_AI_NO_KEY",
      });
    } finally {
      if (saved !== undefined) process.env["ANTHROPIC_API_KEY"] = saved;
    }
    const failing = createAnthropicProvider({
      apiKey: "sk-secret",
      fetch: async () => json({ error: "bad" }, 401),
    });
    const err = await failing.generate({ prompt: "x" }).catch((e: Error) => e);
    expect((err as Error).message).toContain("401");
    expect((err as Error).message).not.toContain("sk-secret");
  });
});

describe("openai-compatible + local providers", () => {
  it("calls chat/completions with a bearer token", async () => {
    const fetchMock = vi.fn<FetchLike>(async () =>
      json({
        model: "m",
        choices: [{ message: { content: "yo" } }],
        usage: { prompt_tokens: 1, completion_tokens: 1 },
      }),
    );
    const out = await createOpenAiCompatibleProvider({ apiKey: "k", fetch: fetchMock }).generate({
      prompt: "hi",
      system: "s",
    });
    expect(out.text).toBe("yo");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect((init.headers as Record<string, string>)["authorization"]).toBe("Bearer k");
    expect(JSON.parse(init.body as string).messages[0]).toEqual({ role: "system", content: "s" });
  });

  it("local provider needs no key and targets a configurable base URL", async () => {
    const fetchMock = vi.fn<FetchLike>(async () =>
      json({ choices: [{ message: { content: "local" } }] }),
    );
    const out = await createLocalProvider({
      baseUrl: "http://127.0.0.1:9999/v1",
      fetch: fetchMock,
    }).generate({ prompt: "p" });
    expect(out).toMatchObject({ text: "local", provider: "local" });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("http://127.0.0.1:9999/v1/chat/completions");
    expect((init.headers as Record<string, string>)["authorization"]).toBeUndefined();
  });

  it("streams chat completion deltas until [DONE]", async () => {
    const fetchMock = vi.fn<FetchLike>(async () =>
      sse([
        'data: {"choices":[{"delta":{"content":"a"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"b"}}]}\n\n',
        "data: [DONE]\n\n",
      ]),
    );
    const out: string[] = [];
    for await (const c of createOpenAiCompatibleProvider({ apiKey: "k", fetch: fetchMock }).stream!(
      { prompt: "x" },
    )) {
      out.push(c.type === "text" ? c.text! : c.type);
    }
    expect(out).toEqual(["a", "b", "done"]);
  });
});
