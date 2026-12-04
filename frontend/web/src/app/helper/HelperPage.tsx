import { analyzeMessage, type AnalyzeMessageResult } from '@safe-path/nlp';
import type { Language } from '@safe-path/shared';
import { useState } from 'react';

export function HelperPage({
  language,
  onTalkToPerson,
  onOpenCare,
}: {
  language: Language;
  onTalkToPerson: () => void;
  onOpenCare: () => void;
}) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnalyzeMessageResult | null>(null);

  const runOnDevice = () => {
    if (!input.trim()) return;
    const analysis = analyzeMessage(input, { languageHint: language });
    setResult(analysis);
  };

  return (
    <section aria-label="On-device helper">
      <div className="banner-row">
        <span className="badge ai">AI · On-device rules first</span>
        <span className="badge">Server LLM: OFF by default</span>
      </div>
      <h1>Say what is happening in your own words</h1>
      <p className="notice">
        This runs locally on your device first. Nothing is logged or sent to any server.
      </p>

      <div className="panel">
        <label htmlFor="helper-input">Your note (stays on this device)</label>
        <textarea
          id="helper-input"
          rows={3}
          placeholder="Example: He checks my phone and took my cash"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="banner-row">
          <button type="button" onClick={runOnDevice}>
            Check options on device
          </button>
          <button type="button" className="talk-person" onClick={onTalkToPerson}>
            Talk to a person
          </button>
        </div>
      </div>

      {result && (
        <div className="grid-2">
          <article className="panel">
            <span className="badge ai">AI · Rules Analysis</span>
            <h2>
              {result.danger
                ? 'Immediate safety helplines shown first'
                : `Suggested category: ${result.category}`}
            </h2>
            <p>
              <strong>Routing mode:</strong> {result.routing_mode} (confidence{' '}
              {Math.round(result.confidence * 100)}%)
            </p>
            <p>
              <strong>Scrubbed preview (PII removed):</strong> {result.redactedText}
            </p>
            <p className="hint">
              Matched content IDs: {result.content_ids.join(', ')} · Script: {result.script} ·
              Language: {result.language}
            </p>
            {result.danger && (
              <button type="button" className="talk-person" onClick={onTalkToPerson}>
                View helplines first (0900000000 SYNTHETIC)
              </button>
            )}
            {result.category === 'sexual' && (
              <button type="button" onClick={onOpenCare}>
                Open 72-hour care pathway
              </button>
            )}
          </article>

          <article className="panel">
            <span className="card-kicker">PICTURE / TAP ALTERNATIVES</span>
            <h2>Prefer to tap instead of typing?</h2>
            <p className="hint">
              When confidence is low or you prefer not to type, use the Care, Directory, or Rights
              pages directly, or talk to a person.
            </p>
            <button type="button" className="talk-person" onClick={onTalkToPerson}>
              Talk to a person
            </button>
          </article>
        </div>
      )}
    </section>
  );
}
