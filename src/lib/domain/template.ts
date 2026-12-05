export interface BriefFields {
  productName: string;
  offer: string;
  audience: string;
  cta: string;
}

const ALLOWED_PLACEHOLDERS = new Set(['productName', 'offer', 'audience', 'cta']);

/**
 * Deterministic single-pass placeholder substitution.
 * - Only substitutes {{productName}}, {{offer}}, {{audience}}, {{cta}}.
 * - Empty fields become "" with no punctuation cleanup.
 * - Placeholder-like text inside user input is treated as literal and never re-substituted.
 */
export function substituteTemplate(templateBody: string, fields: BriefFields): string {
  return templateBody.replace(/\{\{(productName|offer|audience|cta)\}\}/g, (_match, key: keyof BriefFields) => {
    if (!ALLOWED_PLACEHOLDERS.has(key)) return _match;
    return fields[key] ?? '';
  });
}

export function extractPlaceholders(templateBody: string): string[] {
  const matches = templateBody.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g);
  const found = new Set<string>();
  for (const m of matches) {
    found.add(m[1]);
  }
  return Array.from(found);
}
