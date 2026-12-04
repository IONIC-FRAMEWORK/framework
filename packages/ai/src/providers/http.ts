/**
 * Shared HTTP helpers for providers (plain fetch, no vendor SDKs).
 */

import { IonicError } from "@ionicfw/shared";

export type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

export interface ProviderHttpOptions {
  /** API key. If omitted, read from `process.env[apiKeyEnv]` at call time. */
  readonly apiKey?: string;
  readonly apiKeyEnv?: string;
  readonly baseUrl?: string;
  readonly fetch?: FetchLike;
  readonly timeoutMs?: number;
}

export function resolveKey(
  options: ProviderHttpOptions,
  fallbackEnv: string,
  required = true,
): string | undefined {
  const envName = options.apiKeyEnv ?? fallbackEnv;
  const key = options.apiKey ?? process.env[envName];
  if (required && !key) {
    throw new IonicError(
      "IONIC_AI_NO_KEY",
      `Missing API key: set the ${envName} environment variable or pass apiKey.`,
    );
  }
  return key;
}

export async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  options: ProviderHttpOptions,
): Promise<Response> {
  const doFetch: FetchLike = options.fetch ?? ((u, i) => fetch(u, i));
  const res = await doFetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(options.timeoutMs ?? 60_000),
  });
  if (!res.ok) {
    // Truncate provider error text; request headers (API key) are never included.
    const text = (await res.text().catch(() => "")).slice(0, 500);
    throw new IonicError("IONIC_AI_HTTP", `AI provider responded ${res.status}: ${text}`);
  }
  return res;
}

/** Parse a server-sent-events body into `data:` payload strings. */
export async function* sseData(res: Response): AsyncGenerator<string> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, idx).replace(/\r$/, "");
      buf = buf.slice(idx + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
  const rest = buf.trim();
  if (rest.startsWith("data:")) yield rest.slice(5).trim();
}
