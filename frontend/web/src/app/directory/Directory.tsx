import { Badge, Card, Eyebrow, SyntheticBadge } from '@safe-path/ui';
import { serviceRecords } from '@safe-path/content';

function statusLabel(row: (typeof serviceRecords)[number]) {
  if (row.verified_by && row.verified_at) return { tone: 'info' as const, text: 'Verified' };
  if (row.verified_by) return { tone: 'warning' as const, text: 'Verification pending' };
  return { tone: 'muted' as const, text: 'Unverified' };
}

export function Directory() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Directory</Eyebrow>
        <h1 className="font-display text-[1.45rem]">Places that may help</h1>
        <p className="prose-copy mt-2 text-muted">
          Listings below are fictional sample records. Do not travel on them as if they were confirmed.
        </p>
      </header>
      {serviceRecords.map((row) => {
        const status = statusLabel(row);
        return (
          <Card key={row.id}>
            <div className="flex flex-wrap items-center gap-2">
              <SyntheticBadge />
              <Badge tone={status.tone}>{status.text}</Badge>
            </div>
            <h2 className="mt-3 font-display text-[1.1rem]">{row.name}</h2>
            <p className="text-muted">
              {row.region} · {row.zone} · {row.woreda}
            </p>
            <p className="mt-1 text-[0.95rem]">{row.landmark}</p>
            <p className="mt-2">
              <a className="inline-flex min-h-tap items-center" href={`tel:${row.phone_public}`}>
                {row.phone_public}
              </a>
            </p>
            <p className="text-[0.9rem] text-muted">
              {row.hours} · {row.type.replaceAll('_', ' ')} · capacity {row.capacity_status}
            </p>
          </Card>
        );
      })}
    </div>
  );
}
