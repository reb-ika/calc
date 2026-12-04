// OWNER: Jemmy | TASK: A2 | STATUS: stub
import { z } from 'zod';
import { ServiceTypeSchema } from '../enums.js';

// TODO: Expand ServiceSchema fields (names, region, zone, woreda, landmark, hours, languages, etc.) in A2.
export const ServiceSchema = z.object({
  id: z.string(),
  type: ServiceTypeSchema,
  synthetic: z.boolean(),
  verified_by: z.string().nullable(),
  verified_at: z.string().nullable(),
});

export type Service = z.infer<typeof ServiceSchema>;
