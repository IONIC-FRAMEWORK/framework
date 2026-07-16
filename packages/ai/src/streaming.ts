/**
 * Streaming helpers for AsyncIterable provider responses.
 */

import type { AiStreamChunk } from "./types.js";

/**
 * Collect a stream into a single text string.
 */
export async function collectStream(
  stream: AsyncIterable<AiStreamChunk>,
): Promise<string> {
  let text = "";
  for await (const chunk of stream) {
    if (chunk.type === "error") {
      throw new Error(chunk.error ?? "AI stream error");
    }
    if (chunk.type === "text" && chunk.text) {
      text += chunk.text;
    }
  }
  return text;
}

/**
 * Create an empty stub stream that yields nothing then done.
 * Real providers replace this in Phase 11.
 */
export async function* emptyStream(): AsyncGenerator<AiStreamChunk> {
  yield { type: "done" };
}
