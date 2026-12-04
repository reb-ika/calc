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
    'TODO_REVIEW (Nurse): confirm optional evidence-preservation steps before washing or changing clothes.',
    'TODO_REVIEW (Nurse): confirm how to store items in a clean paper bag if you choose to bring them.',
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
      <div className="banner-row">
        <span className="badge warn">Draft, not reviewed</span>
        <span className="badge">TODO_REVIEW: Nurse review required</span>
      </div>
      <h1>Time-sensitive care &amp; follow-up</h1>
      <p className="notice">
        General structure only — not medical advice. A qualified nurse must review all clinical
        windows and instructions before real use.
      </p>

      <div className="grid-2">
        <article className="panel">
          <span className="card-kicker">72-HOUR WINDOW CLOCK (DRAFT)</span>
          <h2>Medical care window</h2>
          <p>
            Hours since incident: <strong>{hoursElapsed}h</strong> ·{' '}
            {hoursRemaining > 0 ? (
              <strong>{hoursRemaining}h remaining in 72h window</strong>
            ) : (
              <strong>Past 72h — care &amp; support options are still available</strong>
            )}
          </p>
          <div className="progress" aria-label="72-hour window progress">
            <span style={{ width: `${percentElapsed}%` }} />
          </div>
          <label htmlFor="hours-elapsed">Adjust hours elapsed (0–96h)</label>
          <input
            id="hours-elapsed"
            type="range"
            min={0}
            max={96}
            value={hoursElapsed}
            onChange={(e) => setHoursElapsed(Number(e.target.value))}
          />
          <p className="hint">
            TODO_REVIEW: exact medical care windows (e.g., PEP, emergency contraception, evidence
            collection) must be confirmed by a nurse.
          </p>
          <button type="button" className="talk-person" onClick={onTalkToPerson}>
            Talk to a person
          </button>
        </article>

        <article className="panel">
          <span className="card-kicker">YOUR CHOICE · DRAFT</span>
          <h2>Before-you-wash card</h2>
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
          <span className="card-kicker">CONTENT ITEMS (DRAFT)</span>
          <h2>Reviewed care cards</h2>
          {careItems.map((item) => (
            <div key={item.id} className="detail-card">
              <span className="badge warn">
                {item.status === 'draft' ? 'Draft, not reviewed' : 'Reviewed'}
              </span>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
