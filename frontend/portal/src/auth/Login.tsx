import { Button, Card, SyntheticBadge } from '@safe-path/ui';
import { type FormEvent, useState } from 'react';

export function Login({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState('staff.demo@synthetic.local');
  const [password, setPassword] = useState('demo2026');
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (email.endsWith('@synthetic.local') && password === 'demo2026') {
      onEnter();
      return;
    }
    setError('Use the synthetic staff account printed on this screen.');
  }

  return (
    <main className="min-h-dvh bg-[#f3f7ef] text-[#0f1711]">
      <div className="mx-auto grid min-h-dvh max-w-5xl gap-8 px-4 py-10 lg:grid-cols-2 lg:items-center">
        <div>
          <SyntheticBadge />
          <h1 className="font-display text-3xl">Institution Portal (SYNTHETIC DEMO)</h1>
          <p className="mt-3 max-w-md text-[#44574a]">
            Desk tools for intake, referrals, capacity, gaps and an event-only audit log. No real
            cases. No names.
          </p>
        </div>
        <Card className="bg-white">
          <form className="grid gap-3" onSubmit={submit}>
            <label className="grid gap-1">
              Staff email
              <input
                className="min-h-tap border border-[#cbd8c3] px-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />
            </label>
            <label className="grid gap-1">
              Password
              <input
                type="password"
                className="min-h-tap border border-[#cbd8c3] px-3"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </label>
            {error ? <p className="text-[#c0392b]">{error}</p> : null}
            <Button type="submit">Enter desk</Button>
            <p className="text-[0.9rem] text-[#44574a]">
              Demo: staff.demo@synthetic.local / demo2026
            </p>
          </form>
        </Card>
      </div>
    </main>
  );
}
