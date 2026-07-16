/**
 * Hydration marker registry — selective / partial hydration map.
 */

import type { HydrationKind, HydrationManifest, HydrationNode } from "./types.js";

let counter = 0;

export function resetHydrationIds(forTests = false): void {
  if (forTests || process.env.NODE_ENV === "test") counter = 0;
}

export class HydrationRegistry {
  private readonly nodes = new Map<string, HydrationNode>();
  private readonly islands = new Set<string>();
  private islandCounter = 0;

  constructor(
    readonly rootId: string,
    readonly partial: boolean,
    readonly clientEntry?: string,
  ) {}

  nextId(prefix = "h"): string {
    counter += 1;
    return `${prefix}-${counter}`;
  }

  register(kind: HydrationKind, tag?: string, islandId?: string): string {
    const id = this.nextId(kind === "island" ? "island" : "h");
    const node: HydrationNode = {
      id,
      kind,
      ...(tag !== undefined ? { tag } : {}),
      ...(islandId !== undefined ? { islandId } : {}),
    };
    this.nodes.set(id, node);
    if (kind === "island" || islandId) {
      this.islands.add(islandId ?? id);
    }
    return id;
  }

  registerIsland(tag?: string): { id: string; islandId: string } {
    this.islandCounter += 1;
    const islandId = `island-${this.islandCounter}`;
    const id = this.register("island", tag, islandId);
    return { id, islandId };
  }

  marker(id: string, islandId?: string): string {
    if (islandId) {
      return ` data-ionic-island="${islandId}" data-ionic-hydrate="${id}"`;
    }
    return ` data-ionic-hydrate="${id}"`;
  }

  toManifest(): HydrationManifest {
    const manifest: HydrationManifest = {
      nodes: Object.fromEntries(this.nodes),
      islands: [...this.islands],
      rootId: this.rootId,
      partial: this.partial,
    };
    if (this.clientEntry !== undefined) {
      return { ...manifest, clientEntry: this.clientEntry };
    }
    return manifest;
  }
}
