import { analyzeMessage, type AnalyzeMessageResult } from '@safe-path/nlp';
import {
  AI_CONFIDENCE_CONFIRM_THRESHOLD,
  AI_CONFIDENCE_PROCEED_THRESHOLD,
  type Language,
} from '@safe-path/shared';
import { filterLlmOutput } from '../../lib/llm/outputFilter.js';
import {
  CLASSIFICATION_SYSTEM_PROMPT,
  looksLikePromptInjection,
  wrapUserDataForClassification,
} from '../../lib/llm/prompts.js';
import type { LlmProvider } from '../../lib/llm/provider.js';
import type { AiClassifyRequest, AiClassifyResponse } from './schema.js';

const DANGER_HELPLINE_IDS = ['helpline-placeholder-01', 'helpline-placeholder-02'];
const MAX_INJECTION_ATTEMPTS = 3;
const DEFAULT_TIMEOUT_MS = 4000;
const DEFAULT_MAX_PER_IP = 20;
const DEFAULT_MAX_PER_SESSION = 10;
const RATE_WINDOW_MS = 60_000;

export interface AiServiceConfig {
  aiEnabled: boolean;
  provider: LlmProvider;
  reviewedContentIds: ReadonlySet<string>;
  timeoutMs?: number;
  maxPerIpPerMinute?: number;
  maxPerSessionPerMinute?: number;
}

export class AiRateLimitError extends Error {
  constructor() {
    super('Too many classification requests');
    this.name = 'AiRateLimitError';
  }
}

interface RateBucket {
  count: number;
  resetAt: number;
}

interface NormalizedRequest {
  scrubbed_text: string;
  smart_assist_enabled: boolean;
  user_previewed_scrubbed: boolean;
  rules_confidence: number;
  language_hint?: Language | undefined;
  session_id: string;
}

function normalizeRequest(req: AiClassifyRequest, clientIp: string): NormalizedRequest {
  if ('scrubbed_text' in req) {
    return req;
  }
  const out: NormalizedRequest = {
    scrubbed_text: req.text,
    smart_assist_enabled: req.smartAssistOptIn,
    user_previewed_scrubbed: true,
    rules_confidence: 0,
    session_id: `ip:${clientIp}`,
  };
  if (req.language) {
    out.language_hint = req.language;
  }
  return out;
}

function buildFallbackResponse(
  rulesResult: AnalyzeMessageResult,
  status: 'ok' | 'unavailable',
  source: 'rules' | 'fallback',
  mode: 'disabled' | 'rules',
  message: string,
): AiClassifyResponse {
  const routingMode = rulesResult.danger
    ? 'proceed'
    : rulesResult.confidence >= AI_CONFIDENCE_PROCEED_THRESHOLD
      ? 'proceed'
      : rulesResult.confidence >= AI_CONFIDENCE_CONFIRM_THRESHOLD
        ? 'confirm'
        : 'picture_cards';

  const contentIds = rulesResult.danger
    ? Array.from(new Set([...DANGER_HELPLINE_IDS, ...rulesResult.content_ids]))
    : rulesResult.content_ids;

  const response: AiClassifyResponse = {
    mode,
    message,
    status,
    source,
    ai_label: 'AI',
    talk_to_person: true,
    category: rulesResult.category,
    danger: rulesResult.danger,
    danger_signals: rulesResult.danger_signals,
    confidence: rulesResult.confidence,
    content_ids: contentIds,
    contentIds,
    needs_clarification: rulesResult.danger ? false : routingMode !== 'proceed',
    routing_mode: routingMode,
    script: rulesResult.script,
    language: rulesResult.language,
  };
  if (rulesResult.tfgbv_subtype) {
    response.tfgbv_subtype = rulesResult.tfgbv_subtype;
  }
  return response;
}

export class AiClassificationService {
  private readonly aiEnabled: boolean;
  private readonly provider: LlmProvider;
  private readonly reviewedContentIds: ReadonlySet<string>;
  private readonly timeoutMs: number;
  private readonly maxPerIp: number;
  private readonly maxPerSession: number;

  // Counters only — never store message text or request bodies.
  private readonly injectionCounters = new Map<string, number>();
  private readonly ipBuckets = new Map<string, RateBucket>();
  private readonly sessionBuckets = new Map<string, RateBucket>();

  constructor(config: AiServiceConfig) {
    this.aiEnabled = config.aiEnabled;
    this.provider = config.provider;
    this.reviewedContentIds = config.reviewedContentIds;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxPerIp = config.maxPerIpPerMinute ?? DEFAULT_MAX_PER_IP;
    this.maxPerSession = config.maxPerSessionPerMinute ?? DEFAULT_MAX_PER_SESSION;
  }

  private checkBucket(buckets: Map<string, RateBucket>, key: string, limit: number): void {
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || now >= existing.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
      return;
    }
    if (existing.count >= limit) {
      throw new AiRateLimitError();
    }
    existing.count += 1;
  }

  async classify(rawReq: AiClassifyRequest, clientIp: string): Promise<AiClassifyResponse> {
    const req = normalizeRequest(rawReq, clientIp);
    this.checkBucket(this.ipBuckets, clientIp, this.maxPerIp);
    this.checkBucket(this.sessionBuckets, req.session_id, this.maxPerSession);

    // 1. Always run on-device rules first.
    const rulesResult = analyzeMessage(
      req.scrubbed_text,
      req.language_hint ? { languageHint: req.language_hint } : {},
    );

    // 2. Danger always wins and routes to helplines FIRST without calling LLM.
    if (rulesResult.danger) {
      return buildFallbackResponse(
        rulesResult,
        'ok',
        'rules',
        'rules',
        'Danger detected; routing to helplines first.',
      );
    }

    // 3. Track injection-looking inputs by counter only (never store text).
    if (looksLikePromptInjection(req.scrubbed_text)) {
      const prev = this.injectionCounters.get(req.session_id) ?? 0;
      const next = prev + 1;
      this.injectionCounters.set(req.session_id, next);
      if (next >= MAX_INJECTION_ATTEMPTS) {
        return buildFallbackResponse(
          rulesResult,
          'unavailable',
          'fallback',
          'rules',
          'LLM unavailable; using on-device rules fallback.',
        );
      }
      return buildFallbackResponse(
        rulesResult,
        'ok',
        'fallback',
        'rules',
        'Using on-device rules fallback.',
      );
    }
    if ((this.injectionCounters.get(req.session_id) ?? 0) >= MAX_INJECTION_ATTEMPTS) {
      return buildFallbackResponse(
        rulesResult,
        'unavailable',
        'fallback',
        'rules',
        'LLM unavailable; using on-device rules fallback.',
      );
    }

    // 4. Gate LLM: must be enabled globally, smart_assist ON, previewed, and low rules confidence.
    if (!this.aiEnabled || !req.smart_assist_enabled) {
      return buildFallbackResponse(
        rulesResult,
        'ok',
        'rules',
        'disabled',
        'Server AI classification is disabled; use on-device rules engine.',
      );
    }
    if (!req.user_previewed_scrubbed || req.rules_confidence >= AI_CONFIDENCE_PROCEED_THRESHOLD) {
      return buildFallbackResponse(
        rulesResult,
        'ok',
        'rules',
        'rules',
        'Classified with on-device rules.',
      );
    }

    // 5. Call LLM with strict delimiters, timeout, and output filter.
    try {
      const llmRes = await this.provider.classify({
        systemPrompt: CLASSIFICATION_SYSTEM_PROMPT,
        userPrompt: wrapUserDataForClassification(req.scrubbed_text),
        timeoutMs: this.timeoutMs,
      });

      const filtered = filterLlmOutput(llmRes.rawText, this.reviewedContentIds);
      if (!filtered) {
        return buildFallbackResponse(
          rulesResult,
          'unavailable',
          'fallback',
          'rules',
          'LLM output invalid; using on-device rules fallback.',
        );
      }

      // If LLM flags danger, helplines must come first.
      if (filtered.danger) {
        const mergedIds = Array.from(new Set([...DANGER_HELPLINE_IDS, ...filtered.content_ids]));
        const dangerResponse: AiClassifyResponse = {
          mode: 'llm',
          message: 'Danger detected; routing to helplines first.',
          status: 'ok',
          source: 'llm',
          ai_label: 'AI',
          talk_to_person: true,
          category: filtered.category,
          danger: true,
          danger_signals: filtered.danger_signals,
          confidence: filtered.confidence,
          content_ids: mergedIds,
          contentIds: mergedIds,
          needs_clarification: false,
          routing_mode: 'proceed',
          script: filtered.script,
          language: filtered.language,
        };
        if (filtered.tfgbv_subtype) {
          dangerResponse.tfgbv_subtype = filtered.tfgbv_subtype;
        }
        return dangerResponse;
      }

      // If LLM returns low confidence (< 0.5), fall back to rules + picture cards.
      if (filtered.confidence < AI_CONFIDENCE_CONFIRM_THRESHOLD) {
        return {
          ...buildFallbackResponse(
            rulesResult,
            'ok',
            'fallback',
            'rules',
            'Low confidence; showing picture cards.',
          ),
          routing_mode: 'picture_cards',
          needs_clarification: true,
        };
      }

      const routingMode =
        filtered.confidence >= AI_CONFIDENCE_PROCEED_THRESHOLD ? 'proceed' : 'confirm';

      const okResponse: AiClassifyResponse = {
        mode: 'llm',
        message: 'Classified with smart assist.',
        status: 'ok',
        source: 'llm',
        ai_label: 'AI',
        talk_to_person: true,
        category: filtered.category,
        danger: false,
        danger_signals: filtered.danger_signals,
        confidence: filtered.confidence,
        content_ids: filtered.content_ids,
        contentIds: filtered.content_ids,
        needs_clarification: routingMode !== 'proceed',
        routing_mode: routingMode,
        script: filtered.script,
        language: filtered.language,
      };
      if (filtered.tfgbv_subtype) {
        okResponse.tfgbv_subtype = filtered.tfgbv_subtype;
      }
      return okResponse;
    } catch {
      return buildFallbackResponse(
        rulesResult,
        'unavailable',
        'fallback',
        'rules',
        'LLM unavailable; using on-device rules fallback.',
      );
    }
  }
}
