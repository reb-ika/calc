import { StrictMode, useState } from 'react';
import { getAppRoot, loadSecondaryModule } from './boot.js';
import { CycleApp, CycleMark } from './disguise/EthCalendar/CycleApp.js';
import './disguise/EthCalendar/cycle.css';
import './index.css';

const CONFIGURED_KEY = 'cycle_configured';
const PIN_KEY = 'calc_plus_pin';
const LANG_KEY = 'calc_plus_lang';
type CalcLang = 'en' | 'am' | 'om' | 'ti';

function getStoredLanguage(): CalcLang {
  try {
    const value = localStorage.getItem(LANG_KEY);
    return value === 'am' || value === 'om' || value === 'ti' ? value : 'en';
  } catch {
    return 'en';
  }
}

function getStoredPin() {
  try {
    return localStorage.getItem(PIN_KEY) || '2580';
  } catch {
    return '2580';
  }
}

function getStoredTheme(): 'light' | 'night' {
  try {
    return localStorage.getItem('cycle_theme') === 'night' ? 'night' : 'light';
  } catch {
    return 'light';
  }
}

const LANG_OPTIONS: Array<{ code: CalcLang; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'am', label: 'አማርኛ (Amharic)' },
  { code: 'om', label: 'Afaan Oromoo' },
  { code: 'ti', label: 'ትግርኛ (Tigrinya)' },
];

export function CalcRoot() {
  const [configured, setConfigured] = useState(() => {
    try {
      return localStorage.getItem(CONFIGURED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [setupPin, setSetupPin] = useState('');
  const [setupLang, setSetupLang] = useState<CalcLang>('en');
  const [setupError, setSetupError] = useState('');

  const completeSetup = () => {
    if (!/^\d{4}$/.test(setupPin)) {
      setSetupError(setupLang === 'am' ? 'ባለ 4 አሃዝ የይለፍ ቃል ያስገቡ።' : 'Enter a 4-digit passcode.');
      return;
    }
    try {
      localStorage.setItem(PIN_KEY, setupPin);
      localStorage.setItem(LANG_KEY, setupLang);
      localStorage.setItem(CONFIGURED_KEY, '1');
    } catch {
      /* restricted storage */
    }
    setSetupError('');
    setConfigured(true);
  };

  const openProtected = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    void loadSecondaryModule();
  };

  const resetSetup = () => {
    try {
      localStorage.removeItem(CONFIGURED_KEY);
    } catch {
      /* restricted storage */
    }
    setSetupPin('');
    setSetupError('');
    setConfigured(false);
  };

  if (!configured) {
    const am = setupLang === 'am';
    return (
      <main className="cycle-setup-shell" data-theme={getStoredTheme()} aria-label="Calendar setup">
        <div className="cycle-setup-box">
          <div className="cycle-brand">
            <CycleMark />
            <h1 className="cycle-brand-name">{am ? 'የዑደት መቁጠሪያ' : 'Cycle Care'}</h1>
          </div>
          <p className="cycle-eth-sub">
            {am
              ? 'ቋንቋዎን እና ባለ 4 አሃዝ የይለፍ ቃልዎን ይምረጡ።'
              : 'Choose your language and a 4-digit passcode.'}
          </p>
          <div className="cycle-setup-card">
            <label htmlFor="setup-lang">{am ? 'ቋንቋ' : 'Language'}</label>
            <select
              id="setup-lang"
              value={setupLang}
              onChange={(event) => setSetupLang(event.target.value as CalcLang)}
            >
              {LANG_OPTIONS.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
            <label htmlFor="setup-pin">{am ? 'ባለ 4 አሃዝ የይለፍ ቃል' : '4-digit passcode'}</label>
            <input
              id="setup-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder={am ? 'ለምሳሌ 2580' : 'e.g. 2580'}
              value={setupPin}
              onChange={(event) => setSetupPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
            />
            <p className="cycle-setup-hint">
              {am
                ? 'በቀን መቁጠሪያው ላይ ቀናትን 1–9 (10 ለ0) በመንካት ወይም በኪቦርድ በመጻፍ መክፈት ይችላሉ።'
                : 'Tip: tap calendar days 1–9 (day 10 = 0) or type your 4 digits on the keyboard to open.'}
            </p>
            {setupError && <p className="cycle-error">{setupError}</p>}
            <button type="button" className="cycle-btn-primary" onClick={completeSetup}>
              {am ? 'አስቀምጥ እና ቀን መቁጠሪያውን ክፈት' : 'Save and open calendar'}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <CycleApp
      initialLanguage={getStoredLanguage()}
      pin={getStoredPin()}
      onUnlock={openProtected}
      onResetSetup={resetSetup}
    />
  );
}

const rootEl = document.getElementById('root');
if (rootEl)
  getAppRoot(rootEl).render(
    <StrictMode>
      <CalcRoot />
    </StrictMode>,
  );
