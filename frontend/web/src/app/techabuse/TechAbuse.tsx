import { Eyebrow } from '@safe-path/ui';
import { frictionRecords, techAbuseRecords } from '@safe-path/content';
import { InfoCard } from '../content-card.js';

export function TechAbuse() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Device safety</Eyebrow>
        <h1 className="font-display text-[1.45rem]">Phones, accounts, location</h1>
        <p className="prose-copy mt-2 text-muted">
          Changing settings on a watched phone can increase risk. Move only if it is safe.
        </p>
      </header>
      {techAbuseRecords.map((item) => (
        <InfoCard key={item.id} item={item} />
      ))}
      {frictionRecords.map((item) => (
        <InfoCard key={item.id} item={item} />
      ))}
    </div>
  );
}
