/**
 * AI configuration — shape only; does not read secrets from the environment.
 */

import type { AiConfig, AiProviderName } from "./types.js";

const PROVIDERS: readonly AiProviderName[] = [
  "openai",
  "anthropic",
  "google",
  "local",
];

const DEFAULT_KEY_ENV: Record<AiProviderName, string> = {
  openai: "OPENAI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  google: "GOOGLE_API_KEY",
  local: "IONIC_LOCAL_AI_URL",
};

/**
 * Resolve config defaults without contacting any provider.
 * TODO(Phase 11): load from ionic.config.ts + env.
 */
export function resolveAiConfig(input: AiConfig = {}): {
  readonly provider: AiProviderName;
  readonly model: string;
  readonly temperature: number;
  readonly apiKeyEnv: string;
  readonly fileAllowlist: readonly string[];
} {
  const provider = input.provider ?? "openai";
  if (!PROVIDERS.includes(provider)) {
    throw new TypeError(
      `@ionicfw/ai: unknown provider "${String(provider)}". Expected: ${PROVIDERS.join(", ")}`,
    );
  }

  return {
    provider,
    model: input.model ?? "default",
    temperature: input.temperature ?? 0.2,
    apiKeyEnv: input.apiKeyEnv ?? DEFAULT_KEY_ENV[provider],
    fileAllowlist: input.fileAllowlist ? [...input.fileAllowlist] : [],
  };
}

export { PROVIDERS as AI_PROVIDERS, DEFAULT_KEY_ENV as AI_DEFAULT_KEY_ENV };
