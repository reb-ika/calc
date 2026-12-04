import { Button, Card, Eyebrow, SagePanel } from '@safe-path/ui';
import { useSession } from '../../state/session.js';

const scopes = [
  {
    key: 'triage_summary' as const,
    title: 'Short situation summary',
    body: 'A few menu choices, not a story. Still optional.',
  },
  {
    key: 'referral_routing' as const,
    title: 'Send me to another desk',
    body: 'Used only if a staff member refers you. Nothing goes until you create a code.',
  },
  {
    key: 'care_notes' as const,
    title: 'Care notes',
    body: 'Off by default. Turn on only if you want a clinician to see extra detail later.',
  },
];

function makeCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * alphabet.length);
    out += alphabet[idx] ?? 'A';
  }
  return out;
}

export function Passport() {
  const consents = useSession((s) => s.consents);
  const setConsent = useSession((s) => s.setConsent);
  const code = useSession((s) => s.passportCode);
  const setPassportCode = useSession((s) => s.setPassportCode);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Referral passport</Eyebrow>
        <h1 className="font-display text-[1.45rem]">A code you control</h1>
        <p className="prose-copy mt-2 text-muted">
          In this demo the code stays on this phone. A real deployment would send ciphertext, not a story.
        </p>
      </header>
      <SagePanel>Nothing is sent automatically. You review each scope, then create a code if you want one.</SagePanel>
      {scopes.map((scope) => (
        <Card key={scope.key} tone="none">
          <label className="flex min-h-tap items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-[var(--primary)]"
              checked={consents[scope.key]}
              onChange={(e) => setConsent(scope.key, e.target.checked)}
            />
            <span>
              <span className="font-medium">{scope.title}</span>
              <span className="prose-copy mt-1 block text-muted">{scope.body}</span>
            </span>
          </label>
        </Card>
      ))}
      <Button
        onClick={() => setPassportCode(makeCode())}
        disabled={!Object.values(consents).some(Boolean)}
      >
        Create demo code
      </Button>
      {code ? (
        <Card>
          <Eyebrow>Demo code</Eyebrow>
          <p className="font-display text-[2rem] tracking-[0.3em]">{code}</p>
          <p className="prose-copy mt-2 text-muted">Show this only to a person you choose. It is not a national ID.</p>
          <Button variant="ghost" className="mt-3" onClick={() => setPassportCode(null)}>
            Discard code
          </Button>
        </Card>
      ) : null}
    </div>
  );
}
