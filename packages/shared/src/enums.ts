import { z } from 'zod';

export const LanguageSchema = z.enum(['en', 'am', 'om', 'ti']);
export type Language = z.infer<typeof LanguageSchema>;

export const ReviewStatusSchema = z.enum(['draft', 'reviewed']);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const PassportStatusSchema = z.enum([
  'issued',
  'redeemed',
  'accepted',
  'referred',
  'closed',
  'expired',
  'revoked',
]);
export type PassportStatus = z.infer<typeof PassportStatusSchema>;

export const ReferralStatusSchema = z.enum(['pending', 'accepted', 'declined', 'completed']);
export type ReferralStatus = z.infer<typeof ReferralStatusSchema>;

export const StaffRoleSchema = z.enum([
  'nurse',
  'shelter_coordinator',
  'legal_officer',
  'counsellor',
  'responder',
  'admin',
]);
export type StaffRole = z.infer<typeof StaffRoleSchema>;

export const ServiceTypeSchema = z.enum([
  'one_stop_centre',
  'health_facility',
  'shelter',
  'specialised_police_unit',
  'free_legal_aid',
  'psychosocial',
  'hotline',
  'livelihood',
]);
export type ServiceType = z.infer<typeof ServiceTypeSchema>;

export const CapacityStatusSchema = z.enum(['available', 'limited', 'full', 'paused']);
export type CapacityStatus = z.infer<typeof CapacityStatusSchema>;

export const AlertKindSchema = z.enum(['duress', 'sos', 'checkin']);
export type AlertKind = z.infer<typeof AlertKindSchema>;

export const AlertStatusSchema = z.enum(['open', 'acknowledged', 'resolved']);
export type AlertStatus = z.infer<typeof AlertStatusSchema>;

export const ConsentScopeSchema = z.enum([
  'triage_summary',
  'referral_routing',
  'care_notes',
  'follow_up_preferences',
]);
export type ConsentScope = z.infer<typeof ConsentScopeSchema>;

export const PassportEventTypeSchema = z.enum([
  'issued',
  'status_checked',
  'redeemed',
  'status_updated',
  'referred',
  'revoked',
  'expired',
]);
export type PassportEventType = z.infer<typeof PassportEventTypeSchema>;

export const AiCategorySchema = z.enum([
  'immediate_safety',
  'health_care',
  'shelter',
  'legal_aid',
  'psychosocial',
  'tech_safety',
  'general_info',
  'uncertain',
]);
export type AiCategory = z.infer<typeof AiCategorySchema>;

export const ScriptTypeSchema = z.enum(['latin', 'ethiopic', 'mixed']);
export type ScriptType = z.infer<typeof ScriptTypeSchema>;

export const ErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'REQUEST_ERROR',
  'UNAUTHORIZED',
  'MFA_REQUIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'GONE',
  'PAYLOAD_TOO_LARGE',
  'RATE_LIMITED',
  'ACCOUNT_LOCKED',
  'INVALID_TRANSITION',
  'SERVICE_UNAVAILABLE',
  'INTERNAL_ERROR',
]);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;
