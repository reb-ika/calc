// OWNER: Jemmy & Sosena | TASK: A2 / D3 | STATUS: stub
import { z } from 'zod';
import { LanguageSchema, ReviewStatusSchema } from '../enums.js';

// TODO: Add structured body/steps/cards fields in A2/D3.
export const ContentItemSchema = z.object({
  id: z.string(),
  locale: LanguageSchema,
  status: ReviewStatusSchema,
  reviewed_by: z.string().optional(),
  reviewed_at: z.string().optional(),
});

export type ContentItem = z.infer<typeof ContentItemSchema>;
