// OWNER: Jemmy | TASK: A2
import { z } from 'zod';
import { LanguageSchema, ServiceTypeSchema } from '../enums.js';

export const ServiceNamesSchema = z.object({
  en: z.string().min(1),
  am: z.string().min(1).optional(),
  om: z.string().min(1).optional(),
  ti: z.string().min(1).optional(),
});
export type ServiceNames = z.infer<typeof ServiceNamesSchema>;

export const ServiceSchema = z
  .object({
    id: z.string().min(1),
    type: ServiceTypeSchema,
    names: ServiceNamesSchema,
    region: z.string().min(1),
    landmark: z.string().min(1),
    phone_public: z.string().min(1),
    hours: z.string().min(1).optional(),
    languages: z.array(LanguageSchema).min(1).optional(),
    synthetic: z.boolean(),
    verified_by: z.string().nullable(),
    verified_at: z.string().nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.synthetic && data.verified_by === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['verified_by'],
        message: 'Non-synthetic service entries must have a non-null verified_by',
      });
    }
  });

export type Service = z.infer<typeof ServiceSchema>;
