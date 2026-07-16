/**
 * SEO / document metadata generation for SSR HTML shells.
 */

import { escapeHtml } from "@ionicfw/runtime";
import type { PageMetadata } from "./types.js";

export function resolveMetadata(
  input: PageMetadata | (() => PageMetadata | Promise<PageMetadata>) | undefined,
): Promise<PageMetadata> {
  if (!input) return Promise.resolve({});
  if (typeof input === "function") return Promise.resolve(input());
  return Promise.resolve(input);
}

export function renderHead(metadata: PageMetadata, lang = "en"): string {
  const title = metadata.title ?? "IONIC App";
  const parts: string[] = [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<title>${escapeHtml(title)}</title>`,
  ];

  if (typeof metadata.description === "string") {
    parts.push(
      `<meta name="description" content="${escapeHtml(metadata.description)}">`,
    );
  }
  if (typeof metadata.robots === "string") {
    parts.push(`<meta name="robots" content="${escapeHtml(metadata.robots)}">`);
  }
  if (typeof metadata.canonical === "string") {
    parts.push(
      `<link rel="canonical" href="${escapeHtml(metadata.canonical)}">`,
    );
  }
  if (metadata.og && typeof metadata.og === "object") {
    for (const [key, value] of Object.entries(metadata.og)) {
      parts.push(
        `<meta property="og:${escapeHtml(key)}" content="${escapeHtml(value)}">`,
      );
    }
  }

  return `<!DOCTYPE html><html lang="${escapeHtml(lang)}"><head>${parts.join("")}</head>`;
}

export function renderHeadClose(): string {
  return `<body>`;
}

export function renderDocumentClose(): string {
  return `</body></html>`;
}
