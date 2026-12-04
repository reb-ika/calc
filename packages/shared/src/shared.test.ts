import { describe, expect, it } from 'vitest';
import { ApiErrorSchema, PASSPORT_CODE_LENGTH } from './index.js';

describe('@safe-path/shared', () => {
  it('validates the standard error shape and constants', () => {
    const parsed = ApiErrorSchema.parse({
      error: { code: 'NOT_FOUND', message: 'Resource not found' },
    });
    expect(parsed.error.code).toBe('NOT_FOUND');
    expect(PASSPORT_CODE_LENGTH).toBe(6);
  });
});
