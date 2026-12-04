import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadSecondaryModule } from './boot.js';
import { CrescentMark, MeskeremApp } from './disguise/EthCalendar/MeskeremApp.js';
import './disguise/EthCalendar/meskerem.css';
import './index.css';

const CONFIGURED_KEY = 'meskerem_configured';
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
      <main className="meskerem-setup-shell" aria-label="Calendar setup">
        <div className="meskerem-setup-box">
          <div className="meskerem-setup-brand">
            <CrescentMark />
            <h1 className="meskerem-brand-name">{am ? 'መስከረም' : 'Meskerem'}</h1>
          </div>
          <p className="meskerem-dual-subtitle">
            {am
              ? 'ቋንቋዎን እና ባለ 4 አሃዝ የይለፍ ቃልዎን ይምረጡ።'
              : 'Choose your language and a 4-digit passcode.'}
          </p>
          <div className="meskerem-setup-card">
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
            {setupError && <p className="meskerem-error">{setupError}</p>}
            <button type="button" className="meskerem-btn-primary" onClick={completeSetup}>
              {am ? 'አስቀምጥ እና ቀን መቁጠሪያውን ክፈት' : 'Save and open calendar'}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <MeskeremApp
      initialLanguage={getStoredLanguage()}
      pin={getStoredPin()}
      onUnlock={openProtected}
      onResetSetup={resetSetup}
    />
  );
}

const rootEl = document.getElementById('root');
if (rootEl)
  createRoot(rootEl).render(
    <StrictMode>
      <CalcRoot />
    </StrictMode>,
  );
