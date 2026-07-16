/**
 * Developer assistant API — explain / fix / optimize / test / generate.
 * Composes prompt templates + AiClient (no hardcoded vendor).
 */

import type { AiClient } from "./client.js";
import { definePromptTemplate, renderTemplate } from "./templates.js";

// Built-in templates (no LLM until client.generate is backed)
definePromptTemplate({
  id: "assistant.explain",
  template:
    "Explain the following code clearly for a TypeScript developer:\n\n{{code}}",
  description: "Explain source code",
});

definePromptTemplate({
  id: "assistant.fix",
  template:
    "Fix the issue described below. Return only the corrected code.\n\nIssue:\n{{issue}}\n\nCode:\n{{code}}",
  description: "Fix code from issue + snippet",
});

definePromptTemplate({
  id: "assistant.optimize",
  template:
    "Optimize this code for performance and clarity:\n\n{{code}}",
  description: "Optimize code",
});

definePromptTemplate({
  id: "assistant.test",
  template:
    "Write Vitest unit tests for the following code:\n\n{{code}}",
  description: "Generate tests",
});

definePromptTemplate({
  id: "assistant.generate",
  template: "{{prompt}}",
  description: "Free-form generate",
});

export interface DeveloperAssistant {
  explain(code: string): Promise<string>;
  fix(code: string, issue: string): Promise<string>;
  optimize(code: string): Promise<string>;
  test(code: string): Promise<string>;
  generate(prompt: string): Promise<string>;
}

export function createAssistant(client: AiClient): DeveloperAssistant {
  return {
    async explain(code: string) {
      const prompt = renderTemplate("assistant.explain", { code });
      const result = await client.generate({ prompt });
      return result.text;
    },
    async fix(code: string, issue: string) {
      const prompt = renderTemplate("assistant.fix", { code, issue });
      const result = await client.generate({ prompt });
      return result.text;
    },
    async optimize(code: string) {
      const prompt = renderTemplate("assistant.optimize", { code });
      const result = await client.generate({ prompt });
      return result.text;
    },
    async test(code: string) {
      const prompt = renderTemplate("assistant.test", { code });
      const result = await client.generate({ prompt });
      return result.text;
    },
    async generate(prompt: string) {
      const rendered = renderTemplate("assistant.generate", { prompt });
      const result = await client.generate({ prompt: rendered });
      return result.text;
    },
  };
}
