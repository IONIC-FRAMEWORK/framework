/**
 * Example: inject a local mock provider (no network).
 * Run after build: node examples/mock-provider.mjs
 */

import { createAi, defineAiProvider } from "../dist/index.js";

const provider = defineAiProvider({
  name: "local",
  async generate({ prompt }) {
    return {
      text: `[mock] ${prompt}`,
      provider: "local",
      model: "mock-1",
    };
  },
});

const ai = createAi({ provider, config: { provider: "local" } });
const result = await ai.generate({ prompt: "Create dashboard component" });
console.log(result.text);
