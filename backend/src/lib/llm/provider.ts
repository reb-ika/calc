// OWNER: Sosena | TASK: D7 | STATUS: stub (provider interface defined by Jemmy in A3)
import type { AiClassifyResponse, Language } from '@safe-path/shared';

export interface LlmClassifyInput {
  scrubbedText: string;
  language?: Language;
}

export interface LlmProvider {
  readonly name: string;
  classify(input: LlmClassifyInput): Promise<AiClassifyResponse>;
}
