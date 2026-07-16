/**
 * Prompt template registry — simple {{var}} interpolation (no LLM).
 */

import { IonicError } from "@ionicfw/shared";

export interface PromptTemplate {
  readonly id: string;
  readonly template: string;
  readonly description?: string;
}

const registry = new Map<string, PromptTemplate>();

export function definePromptTemplate(template: PromptTemplate): PromptTemplate {
  registry.set(template.id, template);
  return template;
}

export function getPromptTemplate(id: string): PromptTemplate | undefined {
  return registry.get(id);
}

/**
 * Replace `{{key}}` placeholders with string values.
 */
export function renderTemplate(
  idOrTemplate: string | PromptTemplate,
  vars: Readonly<Record<string, string>>,
): string {
  const tpl =
    typeof idOrTemplate === "string"
      ? registry.get(idOrTemplate)
      : idOrTemplate;

  if (!tpl) {
    throw new IonicError(
      "IONIC_AI_TEMPLATE_NOT_FOUND",
      `Prompt template not found: ${typeof idOrTemplate === "string" ? idOrTemplate : idOrTemplate.id}`,
    );
  }

  return tpl.template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    return vars[key] ?? "";
  });
}

export function listPromptTemplates(): readonly PromptTemplate[] {
  return [...registry.values()];
}

/** Clear registry — tests only */
export function clearPromptTemplates(): void {
  registry.clear();
}
