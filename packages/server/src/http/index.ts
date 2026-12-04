/**
 * Node HTTP listener + Fetch Request/Response bridge.
 */

import {
  createServer as createHttpServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { Renderable, SSRRenderOptions } from "../ssr/types.js";
import { renderPage, renderToResponse } from "../ssr/index.js";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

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
  (request: IonicRequest, next: () => Promise<IonicResponse>): Promise<IonicResponse>;
}

export type FetchHandler = (request: Request) => Response | Promise<Response>;

export interface ServerOptions {
  readonly port?: number;
  readonly hostname?: string;
  readonly middleware?: readonly Middleware[];
  /** Fetch-compatible request handler (required for a working server). */
  readonly fetch?: FetchHandler;
  /** Max request body in bytes (default 1 MiB). Larger bodies get 413. */
  readonly maxBodyBytes?: number;
}

export interface ServerHandle {
  url: string;
  close(): Promise<void>;
}

/** Default max request body: 1 MiB. */
export const DEFAULT_MAX_BODY_BYTES = 1024 * 1024;

export class PayloadTooLargeError extends Error {
  override readonly name = "PayloadTooLargeError";
}

/** True if `err` (or any error in its cause chain) is a body-size rejection. */
export function isPayloadTooLarge(err: unknown): boolean {
  for (let e: unknown = err, i = 0; e && i < 5; e = (e as { cause?: unknown }).cause, i++) {
    if ((e as { name?: unknown }).name === "PayloadTooLargeError") return true;
  }
  return false;
}

/** Wrap the incoming body so reading more than `limit` bytes errors (prevents memory DoS). */
function limitedBody(req: IncomingMessage, limit: number): ReadableStream<Uint8Array> {
  let seen = 0;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      req.on("data", (chunk: Buffer) => {
        seen += chunk.length;
        if (seen > limit) {
          if (seen - chunk.length <= limit) {
            controller.error(new PayloadTooLargeError("Request body too large"));
          }
          // Discard the rest (bounded memory); the socket closes after the 413 is sent.
          return;
        }
        controller.enqueue(new Uint8Array(chunk));
      });
      req.on("end", () => controller.close());
      req.on("error", (e) => controller.error(e));
    },
    cancel() {
      req.destroy();
    },
  });
}

function incomingToRequest(req: IncomingMessage, maxBodyBytes: number): Request {
  const host = req.headers.host ?? "localhost";
  const url = new URL(req.url ?? "/", `http://${host}`);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) headers.append(key, v);
    } else {
      headers.set(key, value);
    }
  }
  const method = (req.method ?? "GET").toUpperCase();
  const init: RequestInit & { duplex?: "half" } = { method, headers };
  if (method !== "GET" && method !== "HEAD") {
    init.body = limitedBody(req, maxBodyBytes);
    init.duplex = "half";
  }
  return new Request(url, init);
}

/** Stream the Fetch response to Node (no full buffering — large files stay O(chunk) memory). */
async function writeResponse(
  res: ServerResponse,
  response: Response,
  method: string,
): Promise<void> {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  if (!response.body || method === "HEAD") {
    res.end();
    await response.body?.cancel().catch(() => undefined);
    return;
  }
  const reader = response.body.getReader();
  res.on("close", () => void reader.cancel().catch(() => undefined));
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!res.write(value)) await new Promise<void>((r) => res.once("drain", r));
  }
  res.end();
}

/**
 * Start the IONIC HTTP server (Node.js).
 * Resolves after the port is bound (supports `port: 0` for ephemeral).
 */
export async function createServer(options: ServerOptions = {}): Promise<ServerHandle> {
  const port = options.port ?? 3000;
  const hostname = options.hostname ?? "localhost";
  const fetchHandler = options.fetch;

  if (!fetchHandler) {
    throw new Error(
      "@ionicfw/server: createServer requires options.fetch — a (request: Request) => Response handler.",
    );
  }

  // `localhost` binds loopback IPv4 only (works on Windows where it may resolve to ::1,
  // and never exposes a dev server to the network). Use hostname "0.0.0.0" to listen publicly.
  const listenHost = hostname === "localhost" ? "127.0.0.1" : hostname;

  const server = createHttpServer((req, res) => {
    void (async () => {
      try {
        const maxBody = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
        const declared = Number(req.headers["content-length"] ?? 0);
        if (declared > maxBody) {
          res.writeHead(413, { "Content-Type": "text/plain; charset=utf-8", Connection: "close" });
          res.end("Payload Too Large", () => req.destroy());
          req.resume(); // drain without buffering so the response can be delivered
          return;
        }
        const request = incomingToRequest(req, maxBody);
        const response = await fetchHandler(request);
        await writeResponse(res, response, request.method);
      } catch (err) {
        if (isPayloadTooLarge(err)) {
          if (!res.headersSent) {
            res.writeHead(413, {
              "Content-Type": "text/plain; charset=utf-8",
              Connection: "close",
            });
            res.end("Payload Too Large", () => req.destroy());
          }
          return;
        }
        // Never send error details to clients; log server-side only.
        console.error("[ionic] unhandled server error:", err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end("Internal Server Error");
        } else {
          res.destroy();
        }
      }
    })();
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, listenHost, () => resolve());
  });

  const addr = server.address();
  const actualPort = typeof addr === "object" && addr !== null ? addr.port : port;
  const displayHost = hostname === "0.0.0.0" || listenHost === "0.0.0.0" ? "localhost" : hostname;

  return {
    url: `http://${displayHost}:${actualPort}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

export interface SSRHandlerOptions extends SSRRenderOptions {
  readonly render: Renderable;
  readonly stream?: boolean;
}

/**
 * Fetch-compatible SSR page handler (single root component).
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
