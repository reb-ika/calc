import { describe, expect, it } from 'vitest';
import {
  API_ROUTES,
  AiClassifyResponseSchema,
  AlertCreateResponseSchema,
  ApiErrorSchema,
  CategorySchema,
  ContentItemSchema,
  ContentStatusSchema,
  HealthResponseSchema,
  K_ANON_MIN,
  LanguageSchema,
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
  ScriptSchema,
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

  it('validates language, script, category, and content status enums', () => {
    expect(LanguageSchema.parse('am')).toBe('am');
    expect(ScriptSchema.parse('geez')).toBe('geez');
    expect(CategorySchema.parse('tech_facilitated')).toBe('tech_facilitated');
    expect(ContentStatusSchema.parse('draft')).toBe('draft');
  });

  it('accepts a valid draft item with TODO_REVIEW=true and no review metadata', () => {
    const result = ContentItemSchema.safeParse({
      id: 'item-draft-01',
      type: 'rights_card',
      category: 'unknown',
      title: 'Draft Title',
      body: 'TODO_REVIEW: content to be written and reviewed',
      status: 'draft',
      TODO_REVIEW: true,
      safety_critical: false,
      source: 'TODO_REVIEW: source pending',
      locales: ['en'],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a valid reviewed item with reviewed_by, reviewed_at, and TODO_REVIEW=false', () => {
    const result = ContentItemSchema.safeParse({
      id: 'item-reviewed-01',
      type: 'rights_card',
      category: 'physical',
      title: 'Reviewed Title',
      body: 'Reviewed body text',
      status: 'reviewed',
      TODO_REVIEW: false,
      safety_critical: true,
      source: 'Test Source',
      locales: ['en', 'am'],
      reviewed_by: 'Test Reviewer',
      reviewed_at: '2026-12-04T00:00:00Z',
    });
    expect(result.success).toBe(true);
  });

  it('rejects a reviewed item missing reviewed_by or reviewed_at', () => {
    const missingBy = ContentItemSchema.safeParse({
      id: 'item-bad-01',
      type: 'rights_card',
      category: 'unknown',
      title: 'Title',
      body: 'Body',
      status: 'reviewed',
      TODO_REVIEW: false,
      safety_critical: false,
      source: 'Source',
      locales: ['en'],
      reviewed_at: '2026-12-04T00:00:00Z',
    });
    expect(missingBy.success).toBe(false);

    const missingAt = ContentItemSchema.safeParse({
      id: 'item-bad-02',
      type: 'rights_card',
      category: 'unknown',
      title: 'Title',
      body: 'Body',
      status: 'reviewed',
      TODO_REVIEW: false,
      safety_critical: false,
      source: 'Source',
      locales: ['en'],
      reviewed_by: 'Test Reviewer',
    });
    expect(missingAt.success).toBe(false);
  });

  it('rejects a draft item with TODO_REVIEW=false or with review metadata', () => {
    const missingTodo = ContentItemSchema.safeParse({
      id: 'item-bad-03',
      type: 'rights_card',
      category: 'unknown',
      title: 'Title',
      body: 'Body',
      status: 'draft',
      TODO_REVIEW: false,
      safety_critical: false,
      source: 'Source',
      locales: ['en'],
    });
    expect(missingTodo.success).toBe(false);

    const hasReviewer = ContentItemSchema.safeParse({
      id: 'item-bad-04',
      type: 'rights_card',
      category: 'unknown',
      title: 'Title',
      body: 'Body',
      status: 'draft',
      TODO_REVIEW: true,
      safety_critical: false,
      source: 'Source',
      locales: ['en'],
      reviewed_by: 'Should Not Be Here',
    });
    expect(hasReviewer.success).toBe(false);
  });
});
