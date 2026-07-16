/**
 * Client hydration bootstrap — minimal runtime payload for selective hydrate.
 */

import { serializeValue } from "./serializer.js";
import { assertJsIdent } from "./safe-ids.js";
import type { HydrationManifest, SerializedPayload } from "./types.js";

export interface BootstrapOptions {
  readonly globalName?: string;
  readonly defer?: boolean;
}

/**
 * Inline bootstrap script consumed by the client entry.
 * Keeps server ↔ client contract JSON-only (Rust/compiler friendly).
 */
export function generateClientBootstrap(
  manifest: HydrationManifest,
  payload: SerializedPayload,
  options: BootstrapOptions = {},
): string {
  const globalName = assertJsIdent(
    options.globalName ?? "__IONIC__",
    "bootstrapGlobal",
  );
  const boot = {
    manifest,
    payload,
    partial: manifest.partial,
  };
  const json = serializeValue(boot);
  const defer = options.defer !== false ? " defer" : "";
  return `<script${defer}>window.${globalName}=${json};</script>`;
}

/**
 * Progressive enhancement helper — hydrate only marked islands when partial=true.
 */
export function selectHydrationTargets(
  manifest: HydrationManifest,
  root: ParentNode = document,
): Element[] {
  if (!manifest.partial) {
    const el = root.querySelector(`#${manifest.rootId}`);
    return el ? [el as Element] : [];
  }
  const nodes: Element[] = [];
  for (const islandId of manifest.islands) {
    const el = root.querySelector(`[data-ionic-island="${islandId}"]`);
    if (el) nodes.push(el as Element);
  }
  if (nodes.length === 0) {
    const rootEl = root.querySelector(`#${manifest.rootId}`);
    if (rootEl) nodes.push(rootEl as Element);
  }
  return nodes;
}

/**
 * Read serialized payload embedded by SSR.
 */
export function readEmbeddedPayload(id = "ionic-state"): SerializedPayload | null {
  if (typeof document === "undefined") return null;
  const el = document.getElementById(id);
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as SerializedPayload;
  } catch {
    return null;
  }
}

/**
 * Read bootstrap global written by SSR.
 */
export function readBootstrapGlobal(
  globalName = "__IONIC__",
): { manifest: HydrationManifest; payload: SerializedPayload } | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  const boot = w[globalName];
  if (!boot || typeof boot !== "object") return null;
  const b = boot as {
    manifest?: HydrationManifest;
    payload?: SerializedPayload;
  };
  if (!b.manifest || !b.payload) return null;
  return { manifest: b.manifest, payload: b.payload };
}
