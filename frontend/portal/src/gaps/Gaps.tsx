import { Badge, Eyebrow } from '@safe-path/ui';
import { gaps } from '../data.js';

export function Gaps() {
  return (
    <div className="grid gap-4">
      <header>
        <Eyebrow>Gaps</Eyebrow>
        <h1 className="font-display text-2xl">Missing coverage</h1>
        <p className="mt-2 text-muted">
          Coarse region only. No GPS. Synthetic flags for partners to confirm.
        </p>
      </header>
      <table className="portal-table">
        <thead>
          <tr>
            <th>Region</th>
            <th>Gap</th>
            <th>Severity</th>
          </tr>
        </thead>
        <tbody>
          {gaps.map((row) => (
            <tr key={row.region}>
              <td data-label="Region">{row.region}</td>
              <td data-label="Gap">{row.missing}</td>
              <td data-label="Severity">
                <Badge tone={row.severity === 'high' ? 'danger' : 'warning'}>{row.severity}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
