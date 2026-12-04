import { describe, expect, it } from 'vitest';
import { buildApp } from '../../app.js';
import type { LlmProvider } from '../../lib/llm/provider.js';
import { createTestEnv } from '../../test/pgTestDb.js';

describe('ai module (route shell)', () => {
  it('returns safe disabled response when AI_ENABLED=false', async () => {
    const app = await buildApp(createTestEnv({ AI_ENABLED: 'false' }));
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/ai/classify',
        payload: { text: 'Need safe info', language: 'en', smartAssistOptIn: true },
      });
      expect(res.statusCode).toBe(200);
      expect(res.json().mode).toBe('disabled');
      expect(res.json().message).toContain('on-device rules engine');
    } finally {
      await app.close();
    }
  });

  it('delegates to injected LlmProvider interface only when AI_ENABLED=true and opted in', async () => {
    const mockProvider: LlmProvider = {
      name: 'mock-provider',
      async classify() {
        return {
          mode: 'llm',
          message: 'Mock provider classification',
          category: 'general_info',
          danger: false,
          confidence: 0.8,
          contentIds: ['rightnow-placeholder-01'],
          script: 'latin',
          language: 'en',
        };
      },
    };

    const app = await buildApp(createTestEnv({ AI_ENABLED: 'true' }), {
      llmProvider: mockProvider,
    });
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/ai/classify',
        payload: { text: 'Need safe info', language: 'en', smartAssistOptIn: true },
      });
      expect(res.statusCode).toBe(200);
      expect(res.json().mode).toBe('llm');
    } finally {
      await app.close();
    }
  });
});
