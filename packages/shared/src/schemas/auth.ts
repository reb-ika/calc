import { z } from 'zod';
import { StaffRoleSchema } from '../enums.js';

export const StaffProfileSchema = z.object({
  id: z.string().uuid(),
  serviceId: z.string().min(1).max(64),
  role: StaffRoleSchema,
  email: z.string().email(),
  mfaVerified: z.boolean(),
});
export type StaffProfile = z.infer<typeof StaffProfileSchema>;

export const AuthLoginRequestSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
});
export type AuthLoginRequest = z.infer<typeof AuthLoginRequestSchema>;

export const AuthLoginResponseSchema = z.object({
  mfaRequired: z.boolean(),
  staff: StaffProfileSchema,
});
export type AuthLoginResponse = z.infer<typeof AuthLoginResponseSchema>;

export const AuthMfaRequestSchema = z.object({
  code: z.string().regex(/^\d{6}$/, '6-digit TOTP code required'),
});
export type AuthMfaRequest = z.infer<typeof AuthMfaRequestSchema>;

export const AuthMfaResponseSchema = z.object({
  authenticated: z.literal(true),
  staff: StaffProfileSchema,
});
export type AuthMfaResponse = z.infer<typeof AuthMfaResponseSchema>;

export const AuthLogoutResponseSchema = z.object({
  ok: z.literal(true),
});
export type AuthLogoutResponse = z.infer<typeof AuthLogoutResponseSchema>;

export const AuthMeResponseSchema = z.object({
  staff: StaffProfileSchema,
});
export type AuthMeResponse = z.infer<typeof AuthMeResponseSchema>;
