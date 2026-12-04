import { Eyebrow } from '@safe-path/ui';
import { careRecords } from '@safe-path/content';
import { InfoCard } from '../content-card.js';

export function Care() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Care</Eyebrow>
        <h1 className="font-display text-[1.45rem]">Health information</h1>
        <p className="prose-copy mt-2 text-muted">
          Short cards, not a diagnosis. A clinician decides what applies to you.
        </p>
      </header>
      {careRecords.map((item) => (
        <InfoCard key={item.id} item={item} />
      ))}
    </div>
  );
}
