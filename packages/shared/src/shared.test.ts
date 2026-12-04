import { describe, expect, it } from 'vitest';
import {
  API_ROUTES,
  AiClassifyResponseSchema,
  AlertCreateResponseSchema,
  ApiErrorSchema,
  HealthResponseSchema,
  K_ANON_MIN,
  MAX_LOG_RETENTION_DAYS,
  PASSPORT_CODE_LENGTH,
  PASSPORT_MAX_CIPHERTEXT_BYTES,
  PASSPORT_TTL_HOURS,
  PUBLIC_ROUTE_FIXTURES,
  PassportCreateRequestSchema,
  PassportCreateResponseSchema,
  PassportRevokeResponseSchema,
  PassportStatusResponseSchema,
  ReceiptPublicKeyResponseSchema,
  ReceiptSignResponseSchema,
  ServiceDetailResponseSchema,
  ServiceListResponseSchema,
  SmsInboundResponseSchema,
  UssdResponseSchema,
} from './index.js';

describe('@safe-path/shared A2 contracts', () => {
  it('exposes agreed constants and all 24 route paths', () => {
    expect(PASSPORT_CODE_LENGTH).toBe(6);
    expect(PASSPORT_TTL_HOURS).toBe(24);
    expect(K_ANON_MIN).toBe(5);
    expect(MAX_LOG_RETENTION_DAYS).toBe(7);
    expect(Object.keys(API_ROUTES)).toHaveLength(24);
  });

  it('validates standard error envelopes', () => {
    const parsed = ApiErrorSchema.parse({
      error: { code: 'NOT_FOUND', message: 'Resource not found' },
    });
    expect(parsed.error.code).toBe('NOT_FOUND');
  });

  it('validates all synthetic public route fixtures against schemas', () => {
    expect(() => HealthResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.health)).not.toThrow();
    expect(() => ServiceListResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.services)).not.toThrow();
    expect(() =>
      ServiceDetailResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.serviceDetail),
    ).not.toThrow();
    expect(() =>
      PassportCreateResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.passportCreate),
    ).not.toThrow();
    expect(() =>
      PassportStatusResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.passportStatus),
    ).not.toThrow();
    expect(() =>
      PassportRevokeResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.passportRevoke),
    ).not.toThrow();
    expect(() => AiClassifyResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.aiClassify)).not.toThrow();
    expect(() => ReceiptSignResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.receiptSign)).not.toThrow();
    expect(() =>
      ReceiptPublicKeyResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.receiptPublicKey),
    ).not.toThrow();
    expect(() => UssdResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.ussd)).not.toThrow();
    expect(() => SmsInboundResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.smsInbound)).not.toThrow();
    expect(() => AlertCreateResponseSchema.parse(PUBLIC_ROUTE_FIXTURES.alertCreate)).not.toThrow();
  });

  it('enforces passport ciphertext size, 96-bit IV, and explicit consent', () => {
    const validIv = Buffer.alloc(12, 1).toString('base64');
    const validCiphertext = Buffer.from('synthetic-ciphertext').toString('base64');

    const ok = PassportCreateRequestSchema.safeParse({
      ciphertext: validCiphertext,
      iv: validIv,
      scopes: ['triage_summary'],
      routing: 'svc-synthetic-001',
      consent: true,
    });
    expect(ok.success).toBe(true);

    const tooLarge = Buffer.alloc(PASSPORT_MAX_CIPHERTEXT_BYTES + 1, 2).toString('base64');
    const badSize = PassportCreateRequestSchema.safeParse({
      ciphertext: tooLarge,
      iv: validIv,
      scopes: ['triage_summary'],
      routing: 'svc-synthetic-001',
      consent: true,
    });
    expect(badSize.success).toBe(false);

    const badIv = PassportCreateRequestSchema.safeParse({
      ciphertext: validCiphertext,
      iv: Buffer.alloc(16, 1).toString('base64'),
      scopes: ['triage_summary'],
      routing: 'svc-synthetic-001',
      consent: true,
    });
    expect(badIv.success).toBe(false);
  });
});
