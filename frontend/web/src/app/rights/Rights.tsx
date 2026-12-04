import { Eyebrow } from '@safe-path/ui';
import { rightsRecords } from '@safe-path/content';
import { InfoCard } from '../content-card.js';

export function Rights() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Rights</Eyebrow>
        <h1 className="font-display text-[1.45rem]">Choices around reporting</h1>
        <p className="prose-copy mt-2 text-muted">
          This is not legal advice. Institutions apply the law to the facts.
        </p>
      </header>
      {rightsRecords.map((item) => (
        <InfoCard key={item.id} item={item} />
      ))}
    </div>
  );
}
