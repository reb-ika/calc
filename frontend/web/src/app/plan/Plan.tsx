import { Button, Card, Eyebrow, SagePanel, StepFlow } from '@safe-path/ui';
import { planStepRecords } from '@safe-path/content';
import { usePlan } from '../../state/plan.js';
import { DraftBadge } from '../content-card.js';

export function Plan() {
  const checked = usePlan((s) => s.checked);
  const notes = usePlan((s) => s.notes);
  const toggle = usePlan((s) => s.toggle);
  const setNotes = usePlan((s) => s.setNotes);
  const clear = usePlan((s) => s.clear);

  return (
    <div className="flex flex-col gap-4">
      <StepFlow steps={['Now', 'Questions', 'Plan']} currentIndex={2} label="Session steps" />
      <header>
        <Eyebrow>Support plan</Eyebrow>
        <h1 className="font-display text-[1.45rem]">Optional checklist</h1>
        <p className="prose-copy mt-2 text-muted">
          Every item is optional. There is no right path. Uncheck anything that would raise risk.
        </p>
      </header>
      <SagePanel>This plan stays in memory until you Exit, unless you copy it elsewhere yourself.</SagePanel>
      <ol className="flex flex-col gap-3">
        {planStepRecords.map((step, index) => (
          <li key={step.id}>
            <Card>
              <div className="flex items-start justify-between gap-3">
                <Eyebrow>Step {index + 1}</Eyebrow>
                <DraftBadge status={step.status} />
              </div>
              <label className="mt-2 flex min-h-tap items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-[var(--primary)]"
                  checked={Boolean(checked[step.id])}
                  onChange={() => toggle(step.id)}
                />
                <span>
                  <span className="font-medium">{step.title}</span>
                  <span className="prose-copy mt-1 block text-muted">{step.body}</span>
                </span>
              </label>
            </Card>
          </li>
        ))}
      </ol>
      <label className="grid gap-1">
        Private note (this phone, this session)
        <textarea
          className="min-h-[96px] rounded-card border border-border bg-surface p-3"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      <Button variant="ghost" onClick={clear}>
        Clear plan
      </Button>
    </div>
  );
}
