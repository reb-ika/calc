import { Button, Card, Eyebrow, SagePanel } from '@safe-path/ui';
import { useState } from 'react';
import { useSession } from '../../state/session.js';

export function Helper() {
  const circle = useSession((s) => s.circle);
  const addCircle = useSession((s) => s.addCircle);
  const pending = useSession((s) => s.pendingShareId);
  const requestShare = useSession((s) => s.requestShare);
  const confirmShare = useSession((s) => s.confirmShare);
  const [label, setLabel] = useState('');

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Trusted circle</Eyebrow>
        <h1 className="font-display text-[1.45rem]">People you might tell</h1>
        <p className="prose-copy mt-2 text-muted">
          Nicknames only. Phone numbers are not required. Nothing is messaged from this app.
        </p>
      </header>
      <SagePanel>She reviews and confirms any share. This demo never sends SMS, email or a notification.</SagePanel>
      <label className="grid gap-1">
        Nickname
        <input
          className="min-h-tap rounded-card border border-border bg-surface px-3"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={40}
        />
      </label>
      <Button
        variant="ghost"
        disabled={!label.trim()}
        onClick={() => {
          addCircle(label.trim());
          setLabel('');
        }}
      >
        Add to this phone only
      </Button>
      {circle.map((person) => (
        <Card key={person.id} tone="none">
          <p className="font-medium">{person.label}</p>
          <Button variant="quiet" className="mt-3" onClick={() => requestShare(person.id)}>
            Prepare a share
          </Button>
        </Card>
      ))}
      {pending ? (
        <Card tone="danger">
          <Eyebrow>Confirm</Eyebrow>
          <p>Share a demo summary with this nickname? This still does not leave the phone in the prototype.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              onClick={() => {
                confirmShare();
              }}
            >
              Confirm
            </Button>
            <Button variant="ghost" onClick={() => requestShare(null)}>
              Cancel
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
