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
