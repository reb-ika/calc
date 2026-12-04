import { Button, Card, Eyebrow, SagePanel, StepFlow } from '@safe-path/ui';
import { classify } from '@safe-path/nlp';
import { findCard, helplineRecords } from '@safe-path/content';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../../state/session.js';
import { InfoCard } from '../content-card.js';
import { ConfirmCard, PictureCards } from '../triage/Triage.js';

const menus = [
  { id: 'need-now', label: 'I need a safer option now' },
  { id: 'medical', label: 'I may need medical information' },
  { id: 'tech', label: 'Someone may be checking this phone' },
  { id: 'unsure', label: 'I am not sure' },
];

export function RightNow() {
  const navigate = useNavigate();
  const setClassify = useSession((s) => s.setClassify);
  const last = useSession((s) => s.lastClassify);

  function pick(menuId: string) {
    const result = classify({ menuId, locale: 'en' });
    setClassify(result);
  }

  return (
    <div className="flex flex-col gap-4">
      <StepFlow steps={['Now', 'Questions', 'Plan']} currentIndex={0} label="Session steps" />
      <header>
        <Eyebrow>Step 1 of 3</Eyebrow>
        <h1 className="font-display text-[1.45rem]">Right now</h1>
        <p className="prose-copy mt-2 text-muted">
          Choose a short option. You do not need to tell a story. You can leave with Exit at any time.
        </p>
      </header>

      <SagePanel>
        This tool is not monitored and cannot send help to you. 991 and 7711 can.
      </SagePanel>

      <Card tone="danger">
        <Eyebrow>If you are in danger</Eyebrow>
        <ul className="mt-2 space-y-2">
          {helplineRecords.map((line) => (
            <li key={line.id}>
              <a className="inline-flex min-h-tap items-center font-medium" href={`tel:${line.phone}`}>
                {line.phone} {line.name}
              </a>
              <p className="prose-copy text-[0.9rem] text-muted">{line.note}</p>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-2">
        {menus.map((item) => (
          <Button key={item.id} variant="ghost" className="justify-start" onClick={() => pick(item.id)}>
            {item.label}
          </Button>
        ))}
        <Button variant="quiet" onClick={() => navigate('/triage')}>
          More questions
        </Button>
      </div>

      {last?.danger ? (
        <p className="text-muted">Helplines stay at the top because this choice may be urgent.</p>
      ) : null}

      {last?.mode === 'pictures' ? <PictureCards onPick={pick} /> : null}
      {last && last.mode !== 'pictures' ? <ConfirmCard result={last} /> : null}

      {last?.contentIds.map((id) => {
        const card = findCard(id);
        return card ? <InfoCard key={id} item={card} /> : null;
      })}

      <Link className="inline-flex min-h-tap items-center text-primary" to="/plan">
        Open optional plan
      </Link>
    </div>
  );
}
