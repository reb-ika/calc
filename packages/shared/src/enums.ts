import { z } from 'zod';

export const LanguageSchema = z.enum(['en', 'am', 'om', 'ti']);
export type Language = z.infer<typeof LanguageSchema>;

export const ScriptSchema = z.enum(['geez', 'latin', 'mixed']);
export type Script = z.infer<typeof ScriptSchema>;

export const ContentStatusSchema = z.enum(['draft', 'reviewed']);
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

// Alias preserved for existing workspace imports.
export const ReviewStatusSchema = ContentStatusSchema;
export type ReviewStatus = ContentStatus;

export const CategorySchema = z.enum([
  'physical',
  'sexual',
  'psychological',
  'economic',
  'harmful_practice',
  'tech_facilitated',
  'trafficking',
  'child_safety',
  'unknown',
]);
export type Category = z.infer<typeof CategorySchema>;

export const ContentDrawerSchema = z.enum([
  'immediate_safety',
  'support_options',
  'rights',
  'digital_safety',
]);
export type ContentDrawer = z.infer<typeof ContentDrawerSchema>;

export const ContentTypeSchema = z.enum([
  'helpline',
  'scenario',
  'plan_step',
  'care_item',
  'rights_card',
  'friction_card',
  'tech_abuse_item',
]);
export type ContentType = z.infer<typeof ContentTypeSchema>;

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

export const StaffRoleSchema = z.enum([
  'nurse',
  'shelter_coordinator',
  'legal_officer',
  'counsellor',
  'responder',
  'admin',
]);
export type StaffRole = z.infer<typeof StaffRoleSchema>;

// TODO: Confirm final ServiceType taxonomy with Sosena and Elsa in task A2.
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

// TODO: Confirm final ConsentScope placeholders with Elsa in task A2/B6.
export const ConsentScopeSchema = z.enum(['triage_summary', 'referral_routing', 'care_notes']);
export type ConsentScope = z.infer<typeof ConsentScopeSchema>;
