import { z } from 'zod';
import { AiCategorySchema, LanguageSchema, ScriptTypeSchema } from '../enums.js';

export const AiClassifyRequestSchema = z.object({
  text: z.string().trim().min(1).max(2000),
  language: LanguageSchema.optional(),
  smartAssistOptIn: z.boolean().default(false),
});
export type AiClassifyRequest = z.infer<typeof AiClassifyRequestSchema>;

export const AiClassifyResponseSchema = z.object({
  mode: z.enum(['disabled', 'rules', 'llm']),
  message: z.string().min(1),
  category: AiCategorySchema,
  danger: z.boolean(),
  confidence: z.number().min(0).max(1),
  contentIds: z.array(z.string().min(1)),
  script: ScriptTypeSchema,
  language: LanguageSchema,
});
export type AiClassifyResponse = z.infer<typeof AiClassifyResponseSchema>;
