import { z } from 'zod';
import {
  AlertKindSchema,
  CapacityStatusSchema,
  PassportStatusSchema,
  ReferralStatusSchema,
  ServiceTypeSchema,
} from '../enums.js';

export const ReferralCreateRequestSchema = z.object({
  passportId: z.string().uuid(),
  toServiceId: z.string().min(1).max(64),
});
export type ReferralCreateRequest = z.infer<typeof ReferralCreateRequestSchema>;

export const ReferralResponseSchema = z.object({
  id: z.string().uuid(),
  passportId: z.string().uuid(),
  fromServiceId: z.string().min(1).max(64),
  toServiceId: z.string().min(1).max(64),
  status: ReferralStatusSchema,
  createdAt: z.string().datetime(),
});
export type ReferralResponse = z.infer<typeof ReferralResponseSchema>;

export const CapacityUpdateRequestSchema = z.object({
  capacity_status: CapacityStatusSchema,
});
export type CapacityUpdateRequest = z.infer<typeof CapacityUpdateRequestSchema>;

export const CapacityUpdateResponseSchema = z.object({
  id: z.string().min(1).max(64),
  capacity_status: CapacityStatusSchema,
  updatedAt: z.string().datetime(),
});
export type CapacityUpdateResponse = z.infer<typeof CapacityUpdateResponseSchema>;

export const GapsQuerySchema = z.object({
  region: z.string().min(1).max(80).optional(),
});
export type GapsQuery = z.infer<typeof GapsQuerySchema>;

export const GapCellSchema = z.object({
  region: z.string().min(1).max(80),
  serviceType: ServiceTypeSchema,
  count: z.number().int().min(0).nullable(),
  suppressed: z.boolean(),
});
export type GapCell = z.infer<typeof GapCellSchema>;

export const GapsResponseSchema = z.object({
  kMin: z.number().int().min(1),
  cells: z.array(GapCellSchema),
  generatedAt: z.string().datetime(),
});
export type GapsResponse = z.infer<typeof GapsResponseSchema>;

export const AuditQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
export type AuditQuery = z.infer<typeof AuditQuerySchema>;

export const AuditLogItemSchema = z.object({
  id: z.string().uuid(),
  actorStaffId: z.string().uuid().nullable(),
  action: z.string().min(1).max(80),
  objectType: z.string().min(1).max(64),
  objectId: z.string().min(1).max(64),
  at: z.string().datetime(),
});
export type AuditLogItem = z.infer<typeof AuditLogItemSchema>;

export const AuditResponseSchema = z.object({
  items: z.array(AuditLogItemSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
});
export type AuditResponse = z.infer<typeof AuditResponseSchema>;

export const StaffStreamEventSchema = z.object({
  event: z.enum(['heartbeat', 'referral.created', 'alert.created', 'passport.updated']),
  id: z.string().min(1),
  at: z.string().datetime(),
  data: z.object({
    regionCoarse: z.string().optional(),
    kind: AlertKindSchema.optional(),
    serviceId: z.string().optional(),
    status: PassportStatusSchema.optional(),
  }),
});
export type StaffStreamEvent = z.infer<typeof StaffStreamEventSchema>;
