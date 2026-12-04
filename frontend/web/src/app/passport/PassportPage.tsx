import type { ConsentScope } from '@safe-path/shared';
import { useState } from 'react';
import syntheticServices from '../../../../../packages/content/services-synthetic.json';
import { createQrPayload } from '../../lib/qr.js';

const ALL_SCOPES: ConsentScope[] = ['triage_summary', 'referral_routing', 'care_notes'];

function makeRandomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function PassportPage() {
  const [selectedService, setSelectedService] = useState(
    syntheticServices[0]?.id ?? 'svc-sample-01',
  );
  const [scopes, setScopes] = useState<ConsentScope[]>(['triage_summary', 'referral_routing']);
  const [codeWord, setCodeWord] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  const toggleScope = (scope: ConsentScope) => {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const createPassport = () => {
    setGeneratedCode(makeRandomCode());
  };

  return (
    <section aria-label="Tell-once referral passport">
      <div className="banner-row">
        <span className="badge warn">SYNTHETIC DEMO</span>
        <span className="badge">24h expiry · Granular consent</span>
      </div>
      <h1>Tell-once referral passport</h1>
      <p className="notice">
        Share only the scopes you choose using a 6-character code and offline QR card.
      </p>

      <div className="grid-2">
        <article className="panel">
          <label htmlFor="passport-svc">Destination service (Synthetic)</label>
          <select
            id="passport-svc"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
          >
            {syntheticServices.map((s) => (
              <option key={s.id} value={s.id}>
                {s.names.en}
              </option>
            ))}
          </select>

          <p>
            <strong>Consent scopes:</strong>
          </p>
          <div className="banner-row">
            {ALL_SCOPES.map((scope) => (
              <button
                key={scope}
                type="button"
                className={scopes.includes(scope) ? 'step done' : 'step'}
                onClick={() => toggleScope(scope)}
              >
                <span>{scopes.includes(scope) ? '✓' : '+'}</span>
                {scope}
              </button>
            ))}
          </div>

          <label htmlFor="passport-codeword">Optional follow-up code word</label>
          <input
            id="passport-codeword"
            type="text"
            placeholder="e.g. bluebird"
            value={codeWord}
            onChange={(e) => setCodeWord(e.target.value)}
          />

          <button type="button" onClick={createPassport}>
            Generate 6-character passport &amp; QR
          </button>
        </article>

        {generatedCode && (
          <article className="panel">
            <span className="card-kicker">OFFLINE PASSPORT CARD (SYNTHETIC)</span>
            <h2>Code: {generatedCode}</h2>
            <p>
              Service: {selectedService} · Scopes: {scopes.join(', ') || 'none'} · Expires in 24h
            </p>
            <p className="hint">Offline QR payload:</p>
            <code style={{ overflowWrap: 'anywhere', fontSize: '0.85rem' }}>
              {createQrPayload(generatedCode)}
            </code>
          </article>
        )}
      </div>
    </section>
  );
}
