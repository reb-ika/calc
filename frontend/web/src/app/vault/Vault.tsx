import { Button, Card, Eyebrow, SagePanel, TrafficChip } from '@safe-path/ui';
import { findCard } from '@safe-path/content';
import { useSession } from '../../state/session.js';
import { wipeLocalData } from '../../lib/wipe.js';

export function Vault() {
  const items = useSession((s) => s.vaultItems);
  const removeVault = useSession((s) => s.removeVault);
  const clearVault = useSession((s) => s.clearVault);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Vault</Eyebrow>
        <h1 className="font-display text-[1.45rem]">What this phone is holding</h1>
      </header>
      <SagePanel>
        Demo vault is in memory. A production build would encrypt with WebCrypto on this device. Keys would not go to a
        server.
      </SagePanel>
      <Card>
        <h2 className="font-display">Where</h2>
        <p className="prose-copy mt-2 text-muted">
          Selected cards sit in this browser tab. Exit or a five-minute pause clears them. We do not create an account.
        </p>
        <div className="mt-3 grid gap-1">
          <TrafficChip level="red" />
          <TrafficChip level="amber" />
          <TrafficChip level="green" />
        </div>
      </Card>
      {items.length === 0 ? (
        <p className="text-muted">Nothing stored. Use “Keep in vault” on a card if you want a reminder this session.</p>
      ) : (
        items.map((id) => {
          const card = findCard(id);
          return (
            <Card key={id} tone="none">
              <p className="font-medium">{card?.title ?? id}</p>
              <Button variant="ghost" className="mt-3" onClick={() => removeVault(id)}>
                Remove this item
              </Button>
            </Card>
          );
        })
      )}
      <Button
        variant="danger"
        onClick={() => {
          clearVault();
          wipeLocalData();
        }}
      >
        Delete everything this app can reach
      </Button>
      <p className="prose-copy text-[0.9rem] text-muted">
        Deletion here cannot remove call history, screenshots, or your browser&apos;s own history list.
      </p>
    </div>
  );
}
