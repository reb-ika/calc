import { Card, Eyebrow } from '@safe-path/ui';
import { helplineRecords } from '@safe-path/content';

export function Emergency() {
  return (
    <div className="flex flex-col gap-4">
      <Eyebrow>Helplines</Eyebrow>
      <h1 className="font-display text-[1.45rem]">Public numbers</h1>
      {helplineRecords.map((line) => (
        <Card key={line.id} tone="danger">
          <a className="inline-flex min-h-tap items-center font-display text-[1.2rem]" href={`tel:${line.phone}`}>
            {line.phone} {line.name}
          </a>
          <p className="prose-copy mt-2 text-muted">{line.note}</p>
        </Card>
      ))}
    </div>
  );
}
