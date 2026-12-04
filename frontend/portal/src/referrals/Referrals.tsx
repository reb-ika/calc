import { Badge, Eyebrow } from '@safe-path/ui';
import { referralRows } from '../data.js';

export function Referrals() {
  return (
    <div className="grid gap-4">
      <header>
        <Eyebrow>Referrals</Eyebrow>
        <h1 className="font-display text-2xl">Desk to desk</h1>
        <p className="mt-2 text-muted">
          A referral needs her consent scope. These rows are synthetic.
        </p>
      </header>
      <table className="portal-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>From</th>
            <th>To</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {referralRows.map((row) => (
            <tr key={row.id}>
              <td data-label="ID">{row.id}</td>
              <td data-label="From">{row.from}</td>
              <td data-label="To">{row.to}</td>
              <td data-label="Status">
                <Badge tone={row.status === 'declined' ? 'warning' : 'info'}>{row.status}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
