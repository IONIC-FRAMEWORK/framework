import { describe, expect, it } from "vitest";
import {
  AI_NOT_IMPLEMENTED_CODE,
  ai,
  createAi,
  defineAiProvider,
  definePromptTemplate,
  googleProvider,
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

describe("google provider (planned)", () => {
  it("still reports not implemented", async () => {
    await expect(googleProvider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: AI_NOT_IMPLEMENTED_CODE,
    });
  });
});

describe("default client without credentials", () => {
  it("fails with a clear missing-key error instead of calling the network", async () => {
    const saved = process.env["OPENAI_API_KEY"];
    delete process.env["OPENAI_API_KEY"];
    try {
      await expect(ai.generate({ prompt: "x" })).rejects.toMatchObject({ code: "IONIC_AI_NO_KEY" });
    } finally {
      if (saved !== undefined) process.env["OPENAI_API_KEY"] = saved;
    }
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
