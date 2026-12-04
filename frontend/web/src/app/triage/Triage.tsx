import { Button, Card, Eyebrow, StepFlow } from '@safe-path/ui';
import { classify, type ClassifyOutput } from '@safe-path/nlp';
import { findCard } from '@safe-path/content';
import { useState } from 'react';
import { useSession } from '../../state/session.js';
import { IconBed, IconClinic, IconHome, IconLock, IconScale } from '../icons.js';
import { InfoCard } from '../content-card.js';

const regions = ['Addis Ababa', 'Oromia', 'Amhara', 'Tigray', 'Sample Zone'];
const ages = ['Prefer not to say', 'Under 18', '18–24', '25–34', '35+'];

const questions = [
  { id: 'need-now', label: 'Safer option now', icon: <IconHome /> },
  { id: 'medical', label: 'Medical information', icon: <IconClinic /> },
  { id: 'shelter', label: 'A place to stay', icon: <IconBed /> },
  { id: 'legal', label: 'Rights information', icon: <IconScale /> },
  { id: 'tech', label: 'Phone or account safety', icon: <IconLock /> },
];

export function PictureCards({ onPick }: { onPick: (id: string) => void }) {
  return (
    <Card>
      <Eyebrow>Choose a picture</Eyebrow>
      <p className="prose-copy mt-1 text-muted">The app is not sure. Pick the closest card. None of these send a report.</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {questions.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="flex min-h-[96px] w-full flex-col items-center justify-center gap-2 rounded-card border border-border bg-surface-2 px-2 text-center text-[0.95rem]"
              onClick={() => onPick(item.id)}
            >
              {item.icon}
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function ConfirmCard({ result }: { result: ClassifyOutput }) {
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <Card>
      <Eyebrow>Check</Eyebrow>
      <p className="font-display text-[1.15rem]">
        I understood: {result.label}. Is that right?
      </p>
      <p className="prose-copy mt-2 text-[0.9rem] text-muted">
        Confidence {Math.round(result.confidence * 100)}%. Rules only. No story is stored.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button onClick={() => setOk(true)}>Yes</Button>
        <Button variant="ghost" onClick={() => setOk(false)}>
          Not quite
        </Button>
      </div>
      {ok === false ? (
        <p className="mt-3 text-muted">Use the picture cards or another menu item. Nothing was sent.</p>
      ) : null}
    </Card>
  );
}

export function Triage() {
  const setClassify = useSession((s) => s.setClassify);
  const last = useSession((s) => s.lastClassify);
  const [region, setRegion] = useState(regions[4] ?? 'Sample Zone');
  const [age, setAge] = useState(ages[0] ?? 'Prefer not to say');
  const [text, setText] = useState('');

  function pick(menuId: string) {
    setClassify(classify({ menuId, locale: 'en' }));
  }

  function fromText() {
    setClassify(classify({ text, locale: 'en' }));
  }

  return (
    <div className="flex flex-col gap-4">
      <StepFlow steps={['Now', 'Questions', 'Plan']} currentIndex={1} label="Session steps" />
      <header>
        <Eyebrow>Step 2 of 3</Eyebrow>
        <h1 className="font-display text-[1.45rem]">A few optional questions</h1>
        <p className="prose-copy mt-2 text-muted">
          Menus first. Free text is optional and stays on this phone for this session.
        </p>
      </header>

      <div className="grid gap-2">
        {questions.map((item) => (
          <Button key={item.id} variant="ghost" className="justify-start" onClick={() => pick(item.id)}>
            <span className="text-primary">{item.icon}</span>
            {item.label}
          </Button>
        ))}
      </div>

      <label className="grid gap-1 text-[0.95rem]">
        Region or woreda (no GPS)
        <select
          className="min-h-tap rounded-card border border-border bg-surface px-3"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {regions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-[0.95rem]">
        Age range (optional)
        <select
          className="min-h-tap rounded-card border border-border bg-surface px-3"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        >
          {ages.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-[0.95rem]">
        Optional note
        <textarea
          className="min-h-[96px] rounded-card border border-border bg-surface p-3"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Skip if you prefer the menus"
        />
      </label>
      <Button variant="quiet" onClick={fromText}>
        Use optional note
      </Button>

      {last?.mode === 'pictures' ? <PictureCards onPick={pick} /> : null}
      {last && last.mode !== 'pictures' ? <ConfirmCard result={last} /> : null}

      {last?.contentIds.map((id) => {
        const card = findCard(id);
        return card ? <InfoCard key={id} item={card} /> : null;
      })}
    </div>
  );
}
