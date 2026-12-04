import {
  CategorySchema,
  LanguageSchema,
  ScriptSchema,
  AiClassifyRequestSchema as SharedAiClassifyRequestSchema,
} from '@safe-path/shared';
import { z } from 'zod';

export const Phase6AiClassifyRequestSchema = z.object({
  scrubbed_text: z.string().min(1).max(1000),
  smart_assist_enabled: z.boolean(),
  user_previewed_scrubbed: z.boolean(),
  rules_confidence: z.number().min(0).max(1),
  language_hint: LanguageSchema.optional(),
  session_id: z.string().min(1).max(128),
});

export const AiClassifyRequestSchema = z.union([
  Phase6AiClassifyRequestSchema,
  SharedAiClassifyRequestSchema,
]);

export type AiClassifyRequest = z.infer<typeof AiClassifyRequestSchema>;

export const AiClassifyResponseSchema = z.object({
  mode: z.enum(['disabled', 'rules', 'llm']),
  message: z.string().min(1),
  status: z.enum(['ok', 'unavailable']),
  source: z.enum(['llm', 'rules', 'fallback']),
  ai_label: z.literal('AI'),
  talk_to_person: z.literal(true),
  category: CategorySchema,
  tfgbv_subtype: z.string().optional(),
  danger: z.boolean(),
  danger_signals: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  content_ids: z.array(z.string()),
  contentIds: z.array(z.string()),
  needs_clarification: z.boolean(),
  routing_mode: z.enum(['proceed', 'confirm', 'picture_cards']),
  script: ScriptSchema,
  language: LanguageSchema,
});

export type AiClassifyResponse = z.infer<typeof AiClassifyResponseSchema>;
