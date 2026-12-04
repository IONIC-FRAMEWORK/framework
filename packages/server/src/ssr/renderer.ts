/**
 * Core SSR renderer — async components, islands, hydration markers.
 */

import {
  FRAGMENT,
  escapeHtml,
  flattenChildren,
  isVNode,
  type Child,
  type Component,
  type VNode,
  assertSafeTagName,
  isSafeAttrName,
  sanitizeAttrValue,
} from "@ionicfw/runtime";
import { HydrationRegistry } from "./hydration.js";
import { withErrorBoundary } from "./error-boundary.js";
import type {
  HydrationManifest,
  Renderable,
  SSRRenderOptions,
  SSRRenderResult,
  ServerComponent,
} from "./types.js";
import { resolveMetadata, renderDocumentClose, renderHead, renderHeadClose } from "./metadata.js";
import { cacheKey, getCached, setCached } from "./cache.js";
import { createPayload, renderPayloadScript } from "./serializer.js";
import { generateClientBootstrap } from "./client-runtime.js";
import { assertHtmlId } from "./safe-ids.js";

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function isEventProp(name: string): boolean {
  return (
    name.length >= 3 &&
    name.startsWith("on") &&
    name.charCodeAt(2)! >= 65 &&
    name.charCodeAt(2)! <= 90
  );
}

export interface RenderContext {
  readonly registry: HydrationRegistry;
  readonly partial: boolean;
}

function isClientComponent(type: unknown): boolean {
  if (typeof type !== "function") return false;
  const meta = (type as ServerComponent).$$ionic;
  return meta?.client === true || meta?.island === true;
}

function getLoadingComponent(type: Component): Component | undefined {
  return (type as ServerComponent).$$ionic?.loading;
}

async function resolveChild(child: Child): Promise<Child> {
  if (child === null || child === undefined || child === false || child === true) {
    return child;
  }
  if (typeof child === "function") {
    const out = child();
    return out instanceof Promise ? await out : out;
  }
  if (Array.isArray(child)) return child;
  return child;
}

function renderProps(
  props: Record<string, unknown>,
  ctx: RenderContext,
  interactive: boolean,
): string {
  let out = "";
  for (const [rawName, rawValue] of Object.entries(props)) {
    if (rawName === "children" || rawName === "ref" || rawName === "key") continue;
    if (isEventProp(rawName)) {
      if (interactive && ctx.partial) {
        const id = ctx.registry.register("event", rawName);
        out += ctx.registry.marker(id);
      }
      continue;
    }

    const name = rawName === "className" ? "class" : rawName;
    if (!isSafeAttrName(name)) continue;
    let value: unknown = rawValue;
    if (typeof value === "function") {
      try {
        value = (value as () => unknown)();
      } catch {
        continue;
      }
    }

    if (name === "style" && value && typeof value === "object") {
      const css = Object.entries(value as Record<string, string | number>)
        .map(([k, v]) => {
          const key = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
          return `${key}:${typeof v === "number" ? `${v}px` : v}`;
        })
        .join(";");
      if (css) out += ` style="${escapeHtml(css)}"`;
      continue;
    }

    if (value === false || value === null || value === undefined) continue;
    if (value === true) {
      out += ` ${name}`;
      continue;
    }
    out += ` ${name}="${escapeHtml(sanitizeAttrValue(name, String(value)))}"`;
  }
  return out;
}

async function renderChildNode(child: Child, ctx: RenderContext): Promise<string> {
  const resolved = await resolveChild(child);
  if (resolved === null || resolved === undefined || resolved === false || resolved === true) {
    return "";
  }
  if (typeof resolved === "string" || typeof resolved === "number") {
    return escapeHtml(String(resolved));
  }
  if (Array.isArray(resolved)) {
    const parts: string[] = [];
    for (const item of flattenChildren(resolved)) {
      parts.push(await renderChildNode(item, ctx));
    }
    return parts.join("");
  }
  if (isVNode(resolved)) return renderVNode(resolved, ctx);
  return escapeHtml(String(resolved));
}

async function renderComponent(
  Comp: Component,
  props: Record<string, unknown>,
  ctx: RenderContext,
): Promise<string> {
  if (isClientComponent(Comp)) {
    const { id, islandId } = ctx.registry.registerIsland(Comp.name || "Component");
    const loading = getLoadingComponent(Comp);
    const inner = loading
      ? await renderComponent(loading, {}, ctx)
      : `<div data-ionic-island-placeholder="true"></div>`;
    return `<div${ctx.registry.marker(id, islandId)}>${inner}</div>`;
  }

  const out = Comp(props as never);
  const resolved = out instanceof Promise ? await out : out;
  return renderChildNode(resolved, ctx);
}

async function renderVNode(vnode: VNode, ctx: RenderContext): Promise<string> {
  if (vnode.type === FRAGMENT) {
    return renderChildNode(vnode.props.children ?? null, ctx);
  }
  if (typeof vnode.type === "function") {
    return renderComponent(vnode.type, vnode.props as Record<string, unknown>, ctx);
  }

  const tag = assertSafeTagName(vnode.type as string);
  const interactive = ctx.partial && tag !== "html" && tag !== "head" && tag !== "body";
  let marker = "";
  if (interactive) {
    const id = ctx.registry.register("text", tag);
    marker = ctx.registry.marker(id);
  }
  const props = renderProps(vnode.props as Record<string, unknown>, ctx, interactive);
  if (VOID.has(tag)) return `<${tag}${props}${marker} />`;
  const kids = await renderChildNode(vnode.props.children ?? null, ctx);
  return `<${tag}${props}${marker}>${kids}</${tag}>`;
}

export async function renderAppTree(root: Renderable, ctx: RenderContext): Promise<string> {
  return withErrorBoundary(async () => {
    if (typeof root === "function") {
      const out = (root as () => Child | Promise<Child>)();
      const resolved = out instanceof Promise ? await out : out;
      return renderChildNode(resolved, ctx);
    }
    return renderChildNode(root, ctx);
  });
}

export async function renderPage(
  root: Renderable,
  options: SSRRenderOptions = {},
): Promise<SSRRenderResult> {
  const url = options.requestUrl ?? "/";
  const key = cacheKey(url, options.cache);
  if (options.cache) {
    const hit = getCached(key);
    if (hit) return hit;
  }

  const rootId = options.rootId ?? "ionic-root";
  const partial = options.partialHydration ?? true;
  const registry = new HydrationRegistry(rootId, partial, options.clientEntry);
  const ctx: RenderContext = { registry, partial };

  const metadata = await resolveMetadata(options.metadata);
  const lang = options.lang ?? metadata.lang ?? "en";
  const body = await renderAppTree(root, ctx);
  const payload = createPayload(options.serializeData ? await options.serializeData() : null, {});
  const manifest = registry.toManifest();
  const bootstrap = generateClientBootstrap(manifest, payload, {
    globalName: options.bootstrapGlobal ?? "__IONIC__",
  });

  const safeRootId = assertHtmlId(rootId, "rootId");
  const html = [
    renderHead(metadata, lang),
    renderHeadClose(),
    `<div id="${safeRootId}" data-ionic-root="true">`,
    body,
    `</div>`,
    renderPayloadScript(payload),
    bootstrap,
    renderDocumentClose(),
  ].join("");

  const result: SSRRenderResult = { html, manifest, payload, metadata };
  if (options.cache) setCached(key, result, options.cache);
  return result;
}

export async function renderPageBody(
  root: Renderable,
  options: Pick<SSRRenderOptions, "partialHydration" | "clientEntry" | "rootId"> = {},
): Promise<{ body: string; manifest: HydrationManifest }> {
  const rootId = options.rootId ?? "ionic-root";
  const partial = options.partialHydration ?? true;
  const registry = new HydrationRegistry(rootId, partial, options.clientEntry);
  const ctx: RenderContext = { registry, partial };
  const body = await renderAppTree(root, ctx);
  return { body, manifest: registry.toManifest() };
}
