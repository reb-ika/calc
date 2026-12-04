// OWNER: Sosi & Elsa | TASK: C1 / B2 / B4 / B6 / B7
import { isTranslationPending } from '@safe-path/content';
import type { Language } from '@safe-path/shared';
import { useEffect, useState } from 'react';
import { createApiClient } from '../lib/api.js';
import { initAutoLock } from '../lib/autoLock.js';
import { initShakeToExit, quickExit } from '../lib/quickExit.js';
import { wipeLocalData } from '../lib/wipe.js';
import { CarePage } from './care/CarePage.js';
import { DirectoryPage } from './directory/DirectoryPage.js';
import { HelperPage } from './helper/HelperPage.js';
import { PassportPage } from './passport/PassportPage.js';
import { RightsPage } from './rights/RightsPage.js';
import { PrivacyNotice } from './trust/PrivacyNotice.js';
import { VaultPage } from './vault/VaultPage.js';

type View =
  'home' | 'safety' | 'care' | 'helper' | 'directory' | 'passport' | 'rights' | 'vault' | 'trust';

const safetySteps = [
  'Move to a place where you feel more able to choose what happens next.',
  'Keep your essentials close if leaving feels like the safer option.',
  'Consider contacting someone you trust, only if doing so feels safe.',
];

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem('calc_plus_lang');
    if (saved === 'en' || saved === 'am' || saved === 'om' || saved === 'ti') {
      return saved;
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'en';
}

function Header({
  onExit,
  view,
  setView,
  language,
  setLanguage,
}: {
  onExit: () => void;
  view: View;
  setView: (view: View) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}) {
  const links: [View, string][] = [
    ['home', 'Home'],
    ['safety', 'Right now'],
    ['care', 'Care (72h)'],
    ['helper', 'Helper'],
    ['directory', 'Directory'],
    ['passport', 'Passport'],
    ['rights', 'Rights'],
    ['vault', 'Evidence'],
    ['trust', 'Privacy'],
  ];

  return (
    <header className="site-header">
      <div className="brand">
        <span className="brand-mark">SP</span>
        <span>
          <strong>Safe Path</strong>
          <small>Private support demo</small>
        </span>
      </div>
      <nav className="top-nav" aria-label="Main navigation">
        {links.map(([target, label]) => (
          <button
            key={target}
            type="button"
            className={view === target ? 'selected' : ''}
            aria-current={view === target ? 'page' : undefined}
            onClick={() => setView(target)}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="header-actions">
        <select
          aria-label="Language"
          className="lang-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
        >
          <option value="en">English</option>
          <option value="am">አማርኛ (am)</option>
          <option value="om">Afaan Oromoo (om)</option>
          <option value="ti">ትግርኛ (ti)</option>
        </select>
        <button type="button" className="talk-person" onClick={() => setView('directory')}>
          Talk to a person
        </button>
        <button type="button" className="exit" onClick={onExit}>
          Exit
        </button>
      </div>
    </header>
  );
}

function Footer({ view, setView }: { view: View; setView: (view: View) => void }) {
  return (
    <>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={view === 'home' ? 'selected' : ''}
          onClick={() => setView('home')}
        >
          Home
        </button>
        <button
          type="button"
          className={view === 'care' ? 'selected' : ''}
          onClick={() => setView('care')}
        >
          Care
        </button>
        <button
          type="button"
          className={view === 'helper' ? 'selected' : ''}
          onClick={() => setView('helper')}
        >
          Helper
        </button>
        <button
          type="button"
          className={view === 'directory' ? 'selected' : ''}
          onClick={() => setView('directory')}
        >
          Directory
        </button>
      </nav>
      <footer className="site-footer">
        <p>
          <strong>Safe Path</strong> is a synthetic prototype for a safer next step.
        </p>
        <p>Not monitored · No automatic contact · Information needs trusted-partner review</p>
      </footer>
    </>
  );
}

export default function ProtectedApp() {
  const [locked, setLocked] = useState(false);
  const [view, setView] = useState<View>('home');
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const [serviceCount, setServiceCount] = useState(0);

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem('calc_plus_lang', next);
    } catch {
      // Ignore storage errors.
    }
  };

  useEffect(() => {
    const stopAutoLock = initAutoLock(() => setLocked(true), 5 * 60 * 1000);
    const supportsMotion =
      'DeviceMotionEvent' in window &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    const stopShakeExit = supportsMotion ? initShakeToExit(quickExit) : () => undefined;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') quickExit();
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      stopAutoLock();
      stopShakeExit();
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    let usedFallback = false;
    const client = createApiClient({
      onFallback: () => {
        usedFallback = true;
        setApiStatus('offline');
      },
    });
    void Promise.all([client.getHealth(), client.listServices({ limit: 3 })])
      .then(([health, services]) => {
        setServiceCount(services.total);
        if (!usedFallback && health.status === 'ok') setApiStatus('connected');
      })
      .catch(() => setApiStatus('offline'));
  }, []);

  if (locked) {
    return (
      <main className="protected locked">
        <h1>Session locked</h1>
        <p>Your private session closed after inactivity.</p>
        <button type="button" onClick={quickExit}>
          Return to calculator
        </button>
      </main>
    );
  }

  const toggleStep = (index: number) =>
    setCompletedSteps((current) =>
      current.includes(index) ? current.filter((step) => step !== index) : [...current, index],
    );

  const pendingTranslation = isTranslationPending(language);

  return (
    <main className="protected">
      <Header
        onExit={quickExit}
        view={view}
        setView={setView}
        language={language}
        setLanguage={setLanguage}
      />

      {pendingTranslation && (
        <div className="banner-row" role="status">
          <span className="badge warn">Translation pending, showing English ({language})</span>
        </div>
      )}

      {view === 'home' && (
        <>
          <div className="welcome">
            <span className="status-dot" aria-hidden="true" />
            Private session is active
          </div>
          <div className="api-status" role="status">
            <span
              className={apiStatus === 'connected' ? 'status-dot' : 'status-dot muted'}
              aria-hidden="true"
            />
            {apiStatus === 'checking'
              ? 'Checking local support connection…'
              : apiStatus === 'connected'
                ? `Local support connection ready · ${serviceCount} synthetic records`
                : 'Offline mode · reviewed synthetic information available'}
          </div>
          <h1>What would feel most useful right now?</h1>
          <p className="notice">
            You can take one small step, read information, record evidence privately, or leave. You
            do not need to explain what happened.
          </p>
          <div className="cards">
            <button type="button" onClick={() => setView('safety')}>
              <span className="card-kicker">IMMEDIATE SAFETY</span>
              <strong>Right now</strong>
              <span>Short, optional steps for the next few minutes.</span>
              <em>Open pathway →</em>
            </button>
            <button type="button" onClick={() => setView('care')}>
              <span className="card-kicker">72H CARE · DRAFT</span>
              <strong>Medical care &amp; calendar</strong>
              <span>72-hour clock, before-you-wash card, disguised follow-ups.</span>
              <em>Open care →</em>
            </button>
            <button type="button" onClick={() => setView('helper')}>
              <span className="card-kicker">AI · ON-DEVICE</span>
              <strong>Say-it-your-way helper</strong>
              <span>Local rules triage with PII scrubbing &amp; helplines first.</span>
              <em>Open helper →</em>
            </button>
            <button type="button" onClick={() => setView('directory')}>
              <span className="card-kicker">SYNTHETIC DEMO</span>
              <strong>Support directory</strong>
              <span>Browse synthetic clinics, shelters, legal aid &amp; helplines.</span>
              <em>Browse directory →</em>
            </button>
            <button type="button" onClick={() => setView('passport')}>
              <span className="card-kicker">REPORTING</span>
              <strong>Tell-once passport</strong>
              <span>Create a 6-character referral code &amp; offline QR card.</span>
              <em>Create passport →</em>
            </button>
            <button type="button" onClick={() => setView('vault')}>
              <span className="card-kicker">EVIDENCE</span>
              <strong>Encrypted record &amp; receipt</strong>
              <span>Save an encrypted note on device &amp; generate SHA-256 hash.</span>
              <em>Open vault →</em>
            </button>
            <button type="button" onClick={() => setView('rights')}>
              <span className="card-kicker">RIGHTS &amp; DIGITAL SAFETY</span>
              <strong>Rights &amp; tech safety</strong>
              <span>Draft rights cards, device safety &amp; access friction guides.</span>
              <em>Read cards →</em>
            </button>
          </div>
          <p className="synthetic">SYNTHETIC DEMO · No live referral or emergency response</p>
        </>
      )}

      {view === 'safety' && (
        <>
          <button type="button" className="back" onClick={() => setView('home')}>
            ← Back
          </button>
          <div className="progress-label">
            <span>RIGHT NOW</span>
            <span>
              {completedSteps.length} of {safetySteps.length} considered
            </span>
          </div>
          <div className="progress">
            <span style={{ width: `${(completedSteps.length / safetySteps.length) * 100}%` }} />
          </div>
          <h1>One step at a time</h1>
          <p className="notice">Choose only what feels safe. You can stop at any point.</p>
          <ol className="steps">
            {safetySteps.map((step, index) => (
              <li key={step}>
                <button
                  type="button"
                  className={completedSteps.includes(index) ? 'step done' : 'step'}
                  onClick={() => toggleStep(index)}
                  aria-pressed={completedSteps.includes(index)}
                >
                  <span>{completedSteps.includes(index) ? '✓' : index + 1}</span>
                  {step}
                </button>
              </li>
            ))}
          </ol>
          <div className="banner-row">
            <button type="button" onClick={() => setView('care')}>
              Open 72-hour care pathway
            </button>
            <button type="button" className="talk-person" onClick={() => setView('directory')}>
              Talk to a person
            </button>
          </div>
        </>
      )}

      {view === 'care' && <CarePage onTalkToPerson={() => setView('directory')} />}
      {view === 'helper' && (
        <HelperPage
          language={language}
          onTalkToPerson={() => setView('directory')}
          onOpenCare={() => setView('care')}
        />
      )}
      {view === 'directory' && <DirectoryPage />}
      {view === 'passport' && <PassportPage />}
      {view === 'rights' && <RightsPage />}
      {view === 'vault' && <VaultPage />}

      {view === 'trust' && (
        <>
          <button type="button" className="back" onClick={() => setView('home')}>
            ← Back
          </button>
          <h1>Privacy and device limits</h1>
          <PrivacyNotice />
          <button type="button" className="secondary" onClick={wipeLocalData}>
            Delete optional local data
          </button>
        </>
      )}

      <Footer view={view} setView={setView} />
    </main>
  );
}
