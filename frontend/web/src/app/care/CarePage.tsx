import { useState } from 'react';
import careItems from '../../../../../packages/content/care-sv.json';

interface DisguisedReminder {
  id: string;
  date: string;
  label: string;
}

export function CarePage({ onTalkToPerson }: { onTalkToPerson: () => void }) {
  const [hoursElapsed, setHoursElapsed] = useState(12);
  const [washChecklist, setWashChecklist] = useState<number[]>([]);
  const [reminders, setReminders] = useState<DisguisedReminder[]>([
    { id: 'rem-1', date: '2026-12-07', label: 'Routine wellness check — Sample Clinic B' },
  ]);
  const [newDate, setNewDate] = useState('2026-12-10');
  const [newLabel, setNewLabel] = useState('General health follow-up');

  const hoursRemaining = Math.max(0, 72 - hoursElapsed);
  const percentElapsed = Math.min(100, Math.round((hoursElapsed / 72) * 100));

  const beforeWashItems = [
    'Your comfort and safety come first — you choose what feels right.',
    'If you are considering a medical exam, try to pause before washing or changing clothes if safe.',
    'If you change clothes, placing items in a clean paper bag helps preserve them if needed.',
  ];

  const toggleWashItem = (idx: number) => {
    setWashChecklist((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const addReminder = () => {
    if (!newDate || !newLabel.trim()) return;
    setReminders((prev) => [
      ...prev,
      { id: `rem-${Date.now()}`, date: newDate, label: newLabel.trim() },
    ]);
  };

  return (
    <section aria-label="Care pathway">
      <h1>Care &amp; 72-hour guide</h1>
      <p className="notice">
        General guidance only. A health worker can walk through these options with you privately.
      </p>

      <div className="grid-2">
        <article className="panel">
          <span className="card-kicker">72-HOUR WINDOW</span>
          <h2>Medical care timing</h2>
          <p>
            Time elapsed: <strong>{hoursElapsed}h</strong> ·{' '}
            {hoursRemaining > 0 ? (
              <strong>{hoursRemaining}h left in 72h window</strong>
            ) : (
              <strong>Past 72h — care and support are still available</strong>
            )}
          </p>
          <div className="progress" aria-label="72-hour window progress">
            <span style={{ width: `${percentElapsed}%` }} />
          </div>
          <label htmlFor="hours-elapsed">Hours elapsed (0–96h)</label>
          <input
            id="hours-elapsed"
            type="range"
            min={0}
            max={96}
            value={hoursElapsed}
            onChange={(e) => setHoursElapsed(Number(e.target.value))}
          />
          <button type="button" className="talk-person" onClick={onTalkToPerson}>
            Talk to a person
          </button>
        </article>

        <article className="panel">
          <span className="card-kicker">YOUR CHOICE</span>
          <h2>Before you wash</h2>
          <p>You do not have to decide everything at once. Choose only what feels safe.</p>
          <ol className="steps">
            {beforeWashItems.map((item, idx) => (
              <li key={item}>
                <button
                  type="button"
                  className={washChecklist.includes(idx) ? 'step done' : 'step'}
                  onClick={() => toggleWashItem(idx)}
                >
                  <span>{washChecklist.includes(idx) ? '✓' : idx + 1}</span>
                  {item}
                </button>
              </li>
            ))}
          </ol>
        </article>
      </div>

      <div className="grid-2">
        <article className="panel">
          <span className="card-kicker">DISGUISED FOLLOW-UP CALENDAR</span>
          <h2>Health-style reminders (local only)</h2>
          <p className="hint">
            Labels use neutral health wording so they look like routine appointments on a shared
            device.
          </p>
          <ul className="option-list">
            {reminders.map((r) => (
              <li key={r.id}>
                <strong>{r.date}:</strong> {r.label}
              </li>
            ))}
          </ul>
          <label htmlFor="rem-date">Date</label>
          <input
            id="rem-date"
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
          />
          <label htmlFor="rem-label">Neutral reminder label</label>
          <input
            id="rem-label"
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
          />
          <button type="button" onClick={addReminder}>
            Add disguised reminder
          </button>
        </article>

        <article className="panel">
          <span className="card-kicker">CARE INFORMATION</span>
          <h2>Helpful notes</h2>
          {careItems.map((item) => (
            <div key={item.id} className="detail-card">
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
