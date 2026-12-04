import { z } from 'zod';
import { CapacityStatusSchema, LanguageSchema, ServiceTypeSchema } from '../enums.js';

export const ServiceNamesSchema = z.object({
  en: z.string().min(1),
  am: z.string().min(1).optional(),
  om: z.string().min(1).optional(),
  ti: z.string().min(1).optional(),
});
export type ServiceNames = z.infer<typeof ServiceNamesSchema>;

export const ServiceSchema = z
  .object({
    id: z.string().min(1).max(64),
    type: ServiceTypeSchema,
    names: ServiceNamesSchema,
    region: z.string().min(1).max(80),
    zone: z.string().min(1).max(80),
    woreda: z.string().min(1).max(80),
    landmark: z.string().min(1).max(160),
    phone_public: z.string().min(1).max(40),
    hours: z.string().min(1).max(120),
    languages: z.array(LanguageSchema).min(1),
    female_staff: z.boolean(),
    accessibility: z.array(z.string().min(1)).default([]),
    capacity_status: CapacityStatusSchema,
    source: z.string().min(1).max(120),
    verified_by: z.string().nullable(),
    verified_at: z.string().nullable(),
    synthetic: z.boolean(),
    content_ids: z.array(z.string().min(1)).default([]),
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

export const ServiceListQuerySchema = z.object({
  type: ServiceTypeSchema.optional(),
  region: z.string().min(1).max(80).optional(),
  language: LanguageSchema.optional(),
  capacity_status: CapacityStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type ServiceListQuery = z.infer<typeof ServiceListQuerySchema>;

export const ServiceIdParamsSchema = z.object({
  id: z.string().min(1).max(64),
});
export type ServiceIdParams = z.infer<typeof ServiceIdParamsSchema>;

export const ServiceListResponseSchema = z.object({
  items: z.array(ServiceSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  synthetic: z.boolean(),
});
export type ServiceListResponse = z.infer<typeof ServiceListResponseSchema>;

export const ServiceDetailResponseSchema = z.object({
  service: ServiceSchema,
});
export type ServiceDetailResponse = z.infer<typeof ServiceDetailResponseSchema>;
