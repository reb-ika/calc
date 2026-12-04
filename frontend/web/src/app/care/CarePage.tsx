import { useState } from 'react';

interface DisguisedReminder {
  id: string;
  date: string;
  label: string;
}

const REMINDERS_KEY = 'cycle_care_reminders_v1';

const DEFAULT_REMINDERS: DisguisedReminder[] = [
  { id: 'rem-1', date: '2026-12-07', label: 'Routine wellness check' },
];

function loadReminders(): DisguisedReminder[] {
  try {
    const raw = localStorage.getItem(REMINDERS_KEY);
    if (!raw) return DEFAULT_REMINDERS;
    const parsed = JSON.parse(raw) as DisguisedReminder[];
    return Array.isArray(parsed) ? parsed : DEFAULT_REMINDERS;
  } catch {
    return DEFAULT_REMINDERS;
  }
}

export function CarePage({ onTalkToPerson }: { onTalkToPerson: () => void }) {
  const [hoursElapsed, setHoursElapsed] = useState(12);
  const [washChecklist, setWashChecklist] = useState<number[]>([]);
  const [reminders, setReminders] = useState<DisguisedReminder[]>(loadReminders);
  const [newDate, setNewDate] = useState('2026-12-10');
  const [newLabel, setNewLabel] = useState('General health follow-up');

  const hoursRemaining = Math.max(0, 72 - hoursElapsed);
  const percentElapsed = Math.min(100, Math.round((hoursElapsed / 72) * 100));

  const beforeWashItems = [
    'Your comfort and safety come first — you choose every step.',
    'If considering a hospital check, pause before washing or changing clothes if safe.',
    'If you already changed, keeping items in a clean paper bag helps preserve them.',
  ];

  const toggleWashItem = (idx: number) => {
    setWashChecklist((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const addReminder = () => {
    if (!newDate || !newLabel.trim()) return;
    const next = [...reminders, { id: `rem-${Date.now()}`, date: newDate, label: newLabel.trim() }];
    setReminders(next);
    try {
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section className="sp-chat-grid" aria-label="Care pathway">
      <aside className="sp-chat-aside">
        <span className="sp-chat-privacy">72-HOUR MEDICAL GUIDE</span>

        <div className="sp-aside-hero">
          <h2>{hoursRemaining > 0 ? `${hoursRemaining}h left` : 'Past 72h'}</h2>
          <p>
            {hoursRemaining > 0
              ? `Time elapsed: ${hoursElapsed}h. Confidential PEP and emergency care are free at Ethiopian One-Stop Centers.`
              : `Time elapsed: ${hoursElapsed}h. Health checks, counseling, and safe support are still available anytime.`}
          </p>
          <div className="sp-care-progress" aria-label="72-hour window progress">
            <span style={{ width: `${percentElapsed}%` }} />
          </div>
          <label htmlFor="hours-elapsed" style={{ fontSize: '0.78rem', opacity: 0.9 }}>
            Adjust hours elapsed ({hoursElapsed}h)
          </label>
          <input
            id="hours-elapsed"
            type="range"
            min={0}
            max={96}
            value={hoursElapsed}
            onChange={(e) => setHoursElapsed(Number(e.target.value))}
          />
          <button type="button" className="sp-aside-hero-btn" onClick={onTalkToPerson}>
            Find One-Stop Center
          </button>
        </div>

        <div className="sp-aside-card">
          <p className="sp-aside-eyebrow">GANDHI MEMORIAL ONE-STOP</p>
          <p className="sp-helpline-num" style={{ fontSize: '1.35rem' }}>
            +251 91 972 1145
          </p>
          <p className="sp-aside-desc">
            24/7 confidential medical care, counseling, and support in Addis Ababa.
          </p>
          <a className="sp-aside-call" href="tel:+251919721145">
            Call One-Stop Center
          </a>
        </div>
      </aside>

      <div className="sp-chat-card" style={{ minHeight: 'auto', justifyContent: 'flex-start' }}>
        <div>
          <h1>Care &amp; 72-Hour Guide</h1>
          <p className="notice" style={{ marginBottom: '18px' }}>
            Step-by-step guidance at your own pace. A nurse or doctor at any One-Stop Center can
            walk through these options privately with you.
          </p>
        </div>

        <div className="sp-care-stack">
          <article className="sp-care-block">
            <span className="sp-aside-eyebrow">STEP 1 · IMMEDIATE COMFORT</span>
            <h2>Before you wash</h2>
            <p>Check off what feels helpful right now. Nothing is required.</p>
            <ol className="steps" style={{ margin: 0 }}>
              {beforeWashItems.map((item, idx) => (
                <li key={item}>
                  <button
                    type="button"
                    className={`sp-care-step-btn${washChecklist.includes(idx) ? ' done' : ''}`}
                    onClick={() => toggleWashItem(idx)}
                  >
                    <span className="sp-care-step-badge">
                      {washChecklist.includes(idx) ? '✓' : idx + 1}
                    </span>
                    <span>{item}</span>
                  </button>
                </li>
              ))}
            </ol>
          </article>

          <article className="sp-care-block">
            <span className="sp-aside-eyebrow">STEP 2 · MEDICAL OPTIONS IN ETHIOPIA</span>
            <h2>What a One-Stop Center provides</h2>
            <div className="sp-care-two">
              <div className="sp-care-mini">
                <strong>Within 72 hours</strong>
                <p>
                  Free HIV prevention (PEP), emergency contraception, treatment for injuries, and
                  private nurse care under one roof.
                </p>
              </div>
              <div className="sp-care-mini">
                <strong>After 72 hours</strong>
                <p>
                  Full medical checkups, trauma counseling, safe shelter referrals (AWSAD / OPRIFS),
                  and free legal advice via 7711.
                </p>
              </div>
            </div>
          </article>

          <article className="sp-care-block">
            <span className="sp-aside-eyebrow">STEP 3 · QUIET FOLLOW-UP</span>
            <h2>Health-style reminders (saved locally)</h2>
            <p>Uses neutral clinic wording for privacy on a shared phone.</p>
            <ul className="sp-report-list">
              {reminders.map((r) => (
                <li key={r.id}>
                  <strong>{r.date}:</strong> {r.label}
                </li>
              ))}
            </ul>
            <div className="sp-care-form">
              <input
                aria-label="Reminder date"
                type="date"
                className="sp-care-input"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
              />
              <input
                aria-label="Neutral reminder label"
                type="text"
                className="sp-care-input"
                style={{ flex: 1, minWidth: '180px' }}
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <button type="button" className="sp-chat-send" onClick={addReminder}>
                Add reminder
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
