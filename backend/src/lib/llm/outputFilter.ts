import { CategorySchema, LanguageSchema, ScriptSchema } from '@safe-path/shared';
import { z } from 'zod';

export const LlmOutputSchema = z.object({
  category: CategorySchema,
  tfgbv_subtype: z.string().min(1).optional(),
  danger: z.boolean(),
  danger_signals: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  content_ids: z.array(z.string()),
  needs_clarification: z.boolean(),
  script: ScriptSchema,
  language: LanguageSchema,
});

export type LlmOutput = z.infer<typeof LlmOutputSchema>;

const PHONE_LIKE_RE = /(?:\+?\d[\d\s\-().]{4,}\d)/;
const EMAIL_LIKE_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
const NAME_LIKE_RE = /\b(my name is|i am|called)\s+[A-Z][a-z]+/i;

function containsPii(text: string): boolean {
  return PHONE_LIKE_RE.test(text) || EMAIL_LIKE_RE.test(text) || NAME_LIKE_RE.test(text);
}

export function filterLlmOutput(
  rawText: string,
  reviewedContentIds: ReadonlySet<string>,
): LlmOutput | null {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText.trim());
  } catch {
    return null;
  }

  const validated = LlmOutputSchema.safeParse(parsedJson);
  if (!validated.success) {
    return null;
  }

  const data = validated.data;

  // Drop unknown or unreviewed content_ids and any ID containing PII.
  const safeContentIds = data.content_ids.filter(
    (id) => reviewedContentIds.has(id) && !containsPii(id),
  );

  // Filter out phone numbers / names / emails from string arrays.
  const safeDangerSignals = data.danger_signals.filter((s) => !containsPii(s));
  const safeSubtype =
    data.tfgbv_subtype && !containsPii(data.tfgbv_subtype) ? data.tfgbv_subtype : undefined;

  const filtered: LlmOutput = {
    category: data.category,
    danger: data.danger,
    danger_signals: safeDangerSignals,
    confidence: data.confidence,
    content_ids: safeContentIds,
    needs_clarification: data.needs_clarification,
    script: data.script,
    language: data.language,
  };
  if (safeSubtype) {
    filtered.tfgbv_subtype = safeSubtype;
  }
  return filtered;
}
