import { Badge, Card, Eyebrow } from '@safe-path/ui';
import { intakeRows } from '../data.js';

export function Intake() {
  return (
    <div className="grid gap-4">
      <header>
        <Eyebrow>Intake</Eyebrow>
        <h1 className="font-display text-2xl">Codes at the desk</h1>
        <p className="mt-2 text-muted">
          Redeem a six-character code. The log stores the event, not a story.
        </p>
      </header>
      <Card className="max-w-md">
        <label className="grid gap-1">
          Passport code
          <input
            className="min-h-tap border border-border bg-surface px-3 tracking-[0.3em]"
            maxLength={6}
            placeholder="XXXXXX"
          />
        </label>
        <button
          type="button"
          className="mt-3 inline-flex min-h-tap items-center bg-primary px-4 text-on-primary"
        >
          Redeem (demo)
        </button>
      </Card>
      <table className="portal-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Arrived</th>
            <th>Status</th>
            <th>Scopes</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {intakeRows.map((row) => (
            <tr key={row.id}>
              <td data-label="Code">{row.id}</td>
              <td data-label="Arrived">{row.arrived}</td>
              <td data-label="Status">
                <Badge tone="info">{row.status}</Badge>
              </td>
              <td data-label="Scopes">{row.scopes}</td>
              <td data-label="Note">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
