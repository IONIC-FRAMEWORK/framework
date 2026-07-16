/**
 * HTTP server types and SSR handler (Phase 7 HTTP server stub retained).
 */

import { notImplemented } from "@ionicfw/shared";
import type { Renderable, SSRRenderOptions } from "../ssr/types.js";
import { renderPage, renderToResponse } from "../ssr/index.js";

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

export interface IonicRequest {
  readonly method: HttpMethod;
  readonly url: string;
  readonly headers: Headers;
  readonly params: Readonly<Record<string, string>>;
  readonly query: Readonly<Record<string, string>>;
  json<T = unknown>(): Promise<T>;
  text(): Promise<string>;
}

export interface IonicResponse {
  status?: number;
  headers?: Record<string, string>;
  body?: unknown;
}

export type RouteHandler = (
  request: IonicRequest,
) => IonicResponse | Promise<IonicResponse> | unknown;

export interface Middleware {
  (
    request: IonicRequest,
    next: () => Promise<IonicResponse>,
  ): Promise<IonicResponse>;
}

export interface ServerOptions {
  readonly port?: number;
  readonly hostname?: string;
  readonly middleware?: readonly Middleware[];
}

export interface ServerHandle {
  url: string;
  close(): Promise<void>;
}

/**
 * Start the IONIC HTTP server.
 * Full HTTP stack lands in a later phase — SSR is available now.
 */
export function createServer(_options?: ServerOptions): ServerHandle {
  notImplemented("server.createServer", "Phase 7 HTTP listener");
}

export interface SSRHandlerOptions extends SSRRenderOptions {
  readonly render: Renderable;
  readonly stream?: boolean;
}

/**
 * Fetch-compatible SSR page handler.
 */
export function createSSRHandler(options: SSRHandlerOptions) {
  const { render, stream, ...ssrOptions } = options;
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const merged: SSRRenderOptions = {
      ...ssrOptions,
      requestUrl: url.pathname + url.search,
    };
    if (stream) {
      return renderToResponse(render, merged);
    }
    const result = await renderPage(render, merged);
    return new Response(result.html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  };
}
