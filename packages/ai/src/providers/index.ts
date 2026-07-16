/**
 * Provider registry — no vendor hardcoding beyond stub names.
 */

import type { AiProviderName } from "../types.js";
import { anthropicProvider } from "./anthropic.js";
import { googleProvider } from "./google.js";
import { localProvider } from "./local.js";
import { openaiProvider } from "./openai.js";
import type { AiProvider } from "./types.js";

const builtins: Record<AiProviderName, AiProvider> = {
  openai: openaiProvider,
  anthropic: anthropicProvider,
  google: googleProvider,
  local: localProvider,
};

const custom = new Map<string, AiProvider>();

/**
 * Register a custom provider (plugin / app).
 * Does not throw — enables injectable providers without SDKs in-core.
 */
export function registerProvider(provider: AiProvider): void {
  custom.set(provider.name, provider);
}

export function getProvider(name: AiProviderName): AiProvider {
  return custom.get(name) ?? builtins[name];
}

export function createProvider(name: AiProviderName): AiProvider {
  return getProvider(name);
}

/**
 * Identity helper for plugins — returns the same provider object.
 */
export function defineAiProvider(provider: AiProvider): AiProvider {
  return provider;
}

export {
  openaiProvider,
  anthropicProvider,
  googleProvider,
  localProvider,
};

export type { AiProvider } from "./types.js";
