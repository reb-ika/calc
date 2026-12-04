import { Card, Eyebrow } from '@safe-path/ui';
import { capacity } from '../data.js';

export function Capacity() {
  return (
    <div className="grid gap-4">
      <header>
        <Eyebrow>Capacity</Eyebrow>
        <h1 className="font-display text-2xl">Load at this service</h1>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        {capacity.map((row) => (
          <Card key={row.desk}>
            <p className="text-muted">{row.desk}</p>
            <p className="font-display text-3xl">{row.load}%</p>
            <div className="mt-3 h-2 bg-surface-2">
              <div className="h-2 bg-primary" style={{ width: `${row.load}%` }} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
