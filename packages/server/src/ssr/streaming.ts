/**
 * Streaming SSR — progressive HTML generation with low memory footprint.
 */

import type { Renderable, StreamRenderOptions } from "./types.js";
import { renderPage, renderPageBody } from "./renderer.js";
import { resolveMetadata, renderDocumentClose, renderHead, renderHeadClose } from "./metadata.js";
import { createPayload, renderPayloadScript } from "./serializer.js";
import { generateClientBootstrap } from "./client-runtime.js";
import { withErrorBoundary, renderErrorFallback } from "./error-boundary.js";

export async function* streamPage(
  root: Renderable,
  options: StreamRenderOptions = {},
): AsyncGenerator<string> {
  const metadata = await resolveMetadata(options.metadata);
  const lang = options.lang ?? metadata.lang ?? "en";

  yield renderHead(metadata, lang);
  yield renderHeadClose();

  const rootId = options.rootId ?? "ionic-root";
  yield `<div id="${rootId}" data-ionic-root="true">`;

  const streamed = await withErrorBoundary(async () => {
    const bodyOpts = {
      rootId,
      ...(options.partialHydration !== undefined
        ? { partialHydration: options.partialHydration }
        : {}),
      ...(options.clientEntry !== undefined
        ? { clientEntry: options.clientEntry }
        : {}),
    };
    const { body, manifest } = await renderPageBody(root, bodyOpts);
    return { body, manifest };
  });

  if (typeof streamed === "string") {
    yield streamed;
    yield `</div>${renderDocumentClose()}`;
    return;
  }

  yield streamed.body;
  yield `</div>`;

  const payload = createPayload(
    options.serializeData ? await options.serializeData() : null,
    {},
  );
  yield renderPayloadScript(payload);
  yield generateClientBootstrap(streamed.manifest, payload, {
    globalName: options.bootstrapGlobal ?? "__IONIC__",
  });
  yield renderDocumentClose();
}

export async function collectStream(
  root: Renderable,
  options: StreamRenderOptions = {},
): Promise<string> {
  let html = "";
  for await (const chunk of streamPage(root, options)) {
    options.onChunk?.(chunk);
    html += chunk;
  }
  return html;
}

/**
 * Web ReadableStream for Node 18+ / edge runtimes.
 */
export function renderToWebStream(
  root: Renderable,
  options: StreamRenderOptions = {},
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const gen = streamPage(root, options);
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await gen.next();
      if (done) {
        controller.close();
        return;
      }
      options.onChunk?.(value);
      controller.enqueue(encoder.encode(value));
    },
    cancel() {
      gen.return(undefined);
    },
  });
}

/**
 * Convenience wrapper returning a full Response (Fetch API).
 */
export async function renderToResponse(
  root: Renderable,
  options: StreamRenderOptions = {},
): Promise<Response> {
  const stream = renderToWebStream(root, options);
  const metadata = await resolveMetadata(options.metadata);
  return new Response(stream, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...(metadata.title ? { "X-Ionic-Title": metadata.title } : {}),
    },
  });
}

/**
 * Buffered render — same output as stream but single string (tests / simple handlers).
 */
export async function renderPageStreaming(
  root: Renderable,
  options: StreamRenderOptions = {},
) {
  const html = await collectStream(root, options);
  const metadata = await resolveMetadata(options.metadata);
  const payload = createPayload(
    options.serializeData ? await options.serializeData() : null,
    {},
  );
  return {
    html,
    metadata,
    payload,
  };
}

/** Re-export buffered full page render for non-streaming callers. */
export { renderPage } from "./renderer.js";

export function renderLoadingShell(message = "Loading…"): string {
  return `<div data-ionic-loading="true" aria-busy="true">${message}</div>`;
}

export function renderStreamError(error: unknown): string {
  return renderErrorFallback(error);
}
