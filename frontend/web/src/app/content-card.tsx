import { Badge, Button, Card, Eyebrow } from '@safe-path/ui';
import type { ContentCard } from '@safe-path/content';
import { useSession } from '../state/session.js';
import { useUi } from '../state/ui.js';

export function TranslationNotice() {
  const locale = useUi((s) => s.locale);
  if (locale === 'en') return null;
  return (
    <p className="mb-3 text-[0.95rem] text-warning" role="status">
      Translation pending, showing English.
    </p>
  );
}

export function DraftBadge({ status }: { status: string }) {
  if (status === 'reviewed') return <Badge tone="info">Reviewed</Badge>;
  return <Badge tone="warning">Draft, not reviewed</Badge>;
}

export function InfoCard({
  item,
  saveable = true,
}: {
  item: ContentCard;
  saveable?: boolean | undefined;
}) {
  const addVault = useSession((s) => s.addVault);
  const audioFirst = useUi((s) => s.audioFirst);
  const pictureOnly = useUi((s) => s.pictureOnly);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <Eyebrow>Information</Eyebrow>
        <DraftBadge status={item.status} />
      </div>
      <h2 className="mt-1 font-display text-[1.15rem]">{item.title}</h2>
      {item.body || item.summary ? (
        <p className="prose-copy mt-2 text-muted">{item.body ?? item.summary}</p>
      ) : null}
      {pictureOnly ? <p className="mt-2 text-muted">Picture-only is on. Title kept visible.</p> : null}
      {audioFirst ? (
        <Button variant="quiet" className="mt-3" disabled>
          Audio clip not bundled in this demo
        </Button>
      ) : null}
      {saveable ? (
        <Button variant="ghost" className="mt-3" onClick={() => addVault(item.id)}>
          Keep in vault for this session
        </Button>
      ) : null}
    </Card>
  );
}
