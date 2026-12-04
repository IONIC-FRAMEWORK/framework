/**
 * Safe serialization for hydration payloads embedded in HTML.
 */

import type { SerializedPayload } from "./types.js";
import { assertHtmlId } from "./safe-ids.js";

const UNSAFE = /<\/?script/i; // no g flag: .test() must be stateless

export function sanitizeForScriptTag(json: string): string {
  return json.replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

export function serializeValue(value: unknown): string {
  return sanitizeForScriptTag(JSON.stringify(value));
}

export function createPayload(
  data: unknown,
  props: Record<string, unknown> = {},
  buildId?: string,
): SerializedPayload {
  const cleanProps = stripNonSerializable(props);
  const payload: SerializedPayload = {
    props:
      cleanProps && typeof cleanProps === "object" && !Array.isArray(cleanProps)
        ? (cleanProps as Record<string, unknown>)
        : {},
    data: stripNonSerializable(data),
  };
  if (buildId !== undefined) {
    return { ...payload, buildId };
  }
  return payload;
}

/** Remove functions and symbols — never ship to client. */
export function stripNonSerializable(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "function" || typeof value === "symbol") return undefined;
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.map(stripNonSerializable).filter((v) => v !== undefined);
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === "function" || typeof v === "symbol") continue;
    // defineProperty: a `__proto__` key must stay data, never replace the prototype
    Object.defineProperty(out, k, {
      value: stripNonSerializable(v),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

export function renderPayloadScript(payload: SerializedPayload, id = "ionic-state"): string {
  const safeId = assertHtmlId(id, "payload script id");
  const json = serializeValue(payload);
  if (UNSAFE.test(json)) {
    throw new Error("@ionicfw/server: unsafe serialized payload");
  }
  return `<script type="application/json" id="${safeId}">${json}</script>`;
}
