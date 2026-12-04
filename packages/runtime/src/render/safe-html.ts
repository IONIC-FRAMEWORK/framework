/**
 * Output-encoding guards shared by every HTML renderer (runtime + server SSR).
 *
 * - Tag and attribute names are validated, so spreading an untrusted object as
 *   props cannot inject markup (`{ 'x onmouseover=alert(1)': 1 }`).
 * - URL-bearing attributes drop `javascript:`/`vbscript:`/`data:text/html` URLs.
 */

import { IonicError } from "@ionicfw/shared";

const TAG = /^[a-zA-Z][a-zA-Z0-9-]*$/;
const ATTR = /^[a-zA-Z_:][a-zA-Z0-9_.:-]*$/;

const URL_ATTRS = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "poster",
  "cite",
  "background",
  "xlink:href",
  "srcdoc",
]);

// Browsers ignore ASCII whitespace/control chars inside the scheme.
// eslint-disable-next-line no-control-regex
const STRIP = /[\u0000-\u0020\u007f-\u009f]/g;
const DANGEROUS = /^(?:javascript|vbscript):|^data:(?!image\/(?:png|gif|jpe?g|webp|avif);)/i;

export const BLOCKED_URL = "about:blank#blocked";

export function assertSafeTagName(tag: string): string {
  if (!TAG.test(tag)) {
    throw new IonicError("IONIC_UNSAFE_TAG", `Invalid element name: ${JSON.stringify(tag)}`);
  }
  return tag;
}

export function isSafeAttrName(name: string): boolean {
  return ATTR.test(name);
}

/** Returns the value to emit for an attribute, neutralising dangerous URLs. */
export function sanitizeAttrValue(name: string, value: string): string {
  const lower = name.toLowerCase();
  if (lower === "srcdoc") return ""; // arbitrary HTML document — never from props
  if (URL_ATTRS.has(lower) && DANGEROUS.test(value.replace(STRIP, ""))) return BLOCKED_URL;
  return value;
}
