/**
 * Validate identifiers before interpolating into HTML / inline scripts.
 */

import { IonicError } from "@ionicfw/shared";
import { escapeHtml } from "@ionicfw/runtime";

/** HTML id / name tokens safe for attribute values. */
const HTML_ID = /^[A-Za-z][\w:-]*$/;

/** JavaScript IdentifierName (no unicode escapes). */
const JS_IDENT = /^[A-Za-z_$][\w$]*$/;

export function assertHtmlId(value: string, label: string): string {
  if (!HTML_ID.test(value)) {
    throw new IonicError(
      "IONIC_SSR_BAD_ID",
      `Invalid ${label} "${value}". Use a letter followed by letters, digits, _, -, or :.`,
    );
  }
  return escapeHtml(value);
}

export function assertJsIdent(value: string, label: string): string {
  if (!JS_IDENT.test(value)) {
    throw new IonicError(
      "IONIC_SSR_BAD_IDENT",
      `Invalid ${label} "${value}". Must be a JavaScript identifier (e.g. __IONIC__).`,
    );
  }
  return value;
}
