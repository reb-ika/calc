import { Eyebrow } from '@safe-path/ui';
import { audit } from '../data.js';

export function Audit() {
  return (
    <div className="grid gap-4">
      <header>
        <Eyebrow>Audit</Eyebrow>
        <h1 className="font-display text-2xl">Events, not people</h1>
        <p className="mt-2 text-muted">
          No payloads. Retention target: 7 days. Demo rows never expire on screen.
        </p>
      </header>
      <table className="portal-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Object</th>
          </tr>
        </thead>
        <tbody>
          {audit.map((row) => (
            <tr key={`${row.at}-${row.action}`}>
              <td data-label="Time">{row.at}</td>
              <td data-label="Actor">{row.actor}</td>
              <td data-label="Action">{row.action}</td>
              <td data-label="Object">{row.object}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
