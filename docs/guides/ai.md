# AI integration

Status: **Anthropic, OpenAI-compatible and local providers implemented** (text generation, chat, streaming). Tool calling, the Google provider and the CLI assistant commands are planned. Tests use mocked HTTP; no live API calls run in CI.

```ts
import { createAi, createAnthropicProvider, createLocalProvider } from "@ionicfw/ai";

const ai = createAi({ provider: createAnthropicProvider() });   // reads ANTHROPIC_API_KEY at call time
const { text } = await ai.generate({ prompt: "Summarize signals in one line", maxTokens: 100 });

for await (const chunk of ai.stream({ prompt: "Write a haiku" })) {
  if (chunk.type === "text") process.stdout.write(chunk.text!);
}

// Local models (Ollama, llama.cpp, vLLM): IONIC_LOCAL_AI_URL, default http://localhost:11434/v1
const local = createAi({ provider: createLocalProvider({ defaultModel: "llama3.2" }) });
```

- Keys come from env vars (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`) or an explicit `apiKey`; they are sent only as request headers and never included in error messages.
- Requests time out after 60 s by default (`timeoutMs`).
- Inject your own provider with `defineAiProvider` / `createAi({ provider })`.
