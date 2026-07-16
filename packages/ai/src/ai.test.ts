import { describe, expect, it } from "vitest";
import {
  AI_NOT_IMPLEMENTED_CODE,
  ai,
  createAi,
  defineAiProvider,
  definePromptTemplate,
  openaiProvider,
  renderTemplate,
  resolveAiConfig,
} from "./index.js";
import type { AiGenerateResult, AiProvider } from "./index.js";

describe("resolveAiConfig", () => {
  it("defaults to openai", () => {
    const cfg = resolveAiConfig();
    expect(cfg.provider).toBe("openai");
    expect(cfg.apiKeyEnv).toBe("OPENAI_API_KEY");
  });
});

describe("stub providers", () => {
  it("openai generate throws", async () => {
    await expect(
      openaiProvider.generate({ prompt: "hi" }),
    ).rejects.toMatchObject({ code: AI_NOT_IMPLEMENTED_CODE });
  });

  it("default ai.generate throws", async () => {
    await expect(ai.generate({ prompt: "Create dashboard" })).rejects.toMatchObject(
      { code: AI_NOT_IMPLEMENTED_CODE },
    );
  });
});

describe("defineAiProvider / inject", () => {
  it("createAi with mock provider succeeds", async () => {
    const mock: AiProvider = defineAiProvider({
      name: "local",
      async generate(options): Promise<AiGenerateResult> {
        return {
          text: `echo:${options.prompt}`,
          provider: "local",
          model: options.model ?? "mock",
        };
      },
    });

    const client = createAi({ provider: mock });
    const result = await client.generate({ prompt: "Create dashboard component" });
    expect(result.text).toBe("echo:Create dashboard component");
    expect(result.provider).toBe("local");
  });
});

describe("templates", () => {
  it("renders {{vars}}", () => {
    definePromptTemplate({
      id: "test.greet",
      template: "Hello {{name}}",
    });
    expect(renderTemplate("test.greet", { name: "Luka" })).toBe("Hello Luka");
  });
});
