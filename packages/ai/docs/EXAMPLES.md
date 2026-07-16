# Examples — @ionicfw/ai

## Inject a custom provider (no hardcoding)

```ts
import { createAi, defineAiProvider } from "@ionicfw/ai";

const provider = defineAiProvider({
  name: "local",
  async generate({ prompt, model }) {
    return { text: prompt, provider: "local", model: model ?? "local" };
  },
});

const ai = createAi({ provider });
const result = await ai.generate({ prompt: "Create dashboard component" });
```

## Templates

```ts
import { definePromptTemplate, renderTemplate } from "@ionicfw/ai";

definePromptTemplate({
  id: "seo.title",
  template: "Write an SEO title for: {{topic}}",
});

renderTemplate("seo.title", { topic: "IONIC Framework" });
```

## Assistant

```ts
import { createAi, createAssistant } from "@ionicfw/ai";

const assistant = createAssistant(createAi({ provider: myProvider }));
await assistant.explain("export const x = 1");
```

## CLI registry (for CLI package later)

```ts
import { AI_CLI_COMMANDS, getAiCliCommand } from "@ionicfw/ai";

const cmd = getAiCliCommand("generate");
await cmd?.run(["Create button"], { client, cwd: process.cwd(), fileAllowlist: [] });
```
