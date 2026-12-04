// OWNER: Jemmy (route shell only; Sosena owns D7 classification & prompts)
import type { AiClassifyRequest, AiClassifyResponse } from '@safe-path/shared';
import type { AppEnv } from '../../env.js';
import type { LlmProvider } from '../../lib/llm/provider.js';

export async function classifyTextShell(
  input: AiClassifyRequest,
  env: AppEnv,
  provider?: LlmProvider,
): Promise<AiClassifyResponse> {
  if (!env.AI_ENABLED || !input.smartAssistOptIn || !provider) {
    return {
      mode: 'disabled',
      message: 'Server AI classification is disabled; use on-device rules engine.',
      category: 'uncertain',
      danger: false,
      confidence: 0,
      contentIds: [],
      script: 'latin',
      language: input.language ?? 'en',
    };
  }

  return provider.classify({
    scrubbedText: input.text,
    ...(input.language ? { language: input.language } : {}),
  });
}
