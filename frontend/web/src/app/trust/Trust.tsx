import { Card, Eyebrow, SagePanel, TrafficChip } from '@safe-path/ui';

export function Trust() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Limits</Eyebrow>
        <h1 className="font-display text-[1.45rem]">What this app can and cannot do</h1>
      </header>
      <SagePanel>
        Quick Exit shows the calculator again. It does not erase browser history, OS records, notifications or network
        logs.
      </SagePanel>
      <Card>
        <h2 className="font-display">Stored</h2>
        <p className="prose-copy mt-2 text-muted">
          By default: nothing lasting. If you keep a card, it sits in this tab until Exit, auto-lock, or delete.
        </p>
      </Card>
      <Card>
        <h2 className="font-display">Where</h2>
        <p className="prose-copy mt-2 text-muted">
          This demo does not write a server profile. Directory pages may load synthetic JSON from the app bundle.
        </p>
      </Card>
      <Card>
        <h2 className="font-display">Who can see it</h2>
        <p className="prose-copy mt-2 text-muted">
          Anyone who can unlock this phone and this tab. A production vault would still be readable if they also know
          the PIN and watch the screen.
        </p>
      </Card>
      <Card>
        <h2 className="font-display">Deletion</h2>
        <p className="prose-copy mt-2 text-muted">
          Vault → Delete everything this app can reach. That cannot wipe your carrier call log or screenshots.
        </p>
      </Card>
      <div className="grid gap-2">
        <TrafficChip level="red" />
        <TrafficChip level="amber" />
        <TrafficChip level="green" />
      </div>
    </div>
  );
}
