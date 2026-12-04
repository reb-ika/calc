import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadSecondaryModule } from './boot.js';
import './index.css';

const CONFIGURED_KEY = 'calc_plus_configured';
const PIN_KEY = 'calc_plus_pin';
const LANG_KEY = 'calc_plus_lang';

type CalcLang = 'en' | 'am' | 'om' | 'ti';

const LANG_OPTIONS: Array<{ code: CalcLang; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'am', label: 'አማርኛ (Amharic)' },
  { code: 'om', label: 'Afaan Oromoo' },
  { code: 'ti', label: 'ትግርኛ (Tigrinya)' },
];

export function CalcRoot() {
  const [configured, setConfigured] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CONFIGURED_KEY) === '1';
    } catch {
      return true;
    }
  });
  const [setupPin, setSetupPin] = useState('');
  const [setupLang, setSetupLang] = useState<CalcLang>('en');
  const [setupError, setSetupError] = useState('');

  const [display, setDisplay] = useState('0');
  const [code, setCode] = useState('');
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [startsNewNumber, setStartsNewNumber] = useState(false);

  const completeSetup = () => {
    if (!/^\d{4}$/.test(setupPin)) {
      setSetupError('Enter a 4-digit passcode.');
      return;
    }
    try {
      localStorage.setItem(PIN_KEY, setupPin);
      localStorage.setItem(LANG_KEY, setupLang);
      localStorage.setItem(CONFIGURED_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    setSetupError('');
    setConfigured(true);
  };

  const getActivePin = (): string => {
    try {
      return localStorage.getItem(PIN_KEY) || '2580';
    } catch {
      return '2580';
    }
  };

  const press = (value: string) => {
    setDisplay((current) => (startsNewNumber || current === '0' ? value : current + value));
    setCode((current) => (current.length < 4 ? current + value : current));
    setStartsNewNumber(false);
  };

  const clear = () => {
    setDisplay('0');
    setCode('');
    setStoredValue(null);
    setOperator(null);
    setStartsNewNumber(false);
  };

  const chooseOperator = (nextOperator: string) => {
    const currentValue = Number(display);
    if (!Number.isFinite(currentValue)) return;
    setStoredValue(currentValue);
    setOperator(nextOperator);
    setStartsNewNumber(true);
    setCode('');
  };

  const calculate = () => {
    if (code === getActivePin()) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      void loadSecondaryModule();
      return;
    }
    if (storedValue === null || operator === null) {
      setCode('');
      return;
    }
    const currentValue = Number(display);
    const result =
      operator === '+'
        ? storedValue + currentValue
        : operator === '-'
          ? storedValue - currentValue
          : operator === '×'
            ? storedValue * currentValue
            : currentValue === 0
              ? NaN
              : storedValue / currentValue;
    setDisplay(Number.isFinite(result) ? String(result) : 'Error');
    setStoredValue(null);
    setOperator(null);
    setStartsNewNumber(true);
    setCode('');
  };

  if (!configured) {
    return (
      <main className="calculator" aria-label="Calc Plus initial setup">
        <h1>Calc Plus</h1>
        <p className="hint">First-time setup: choose your language and 4-digit passcode.</p>
        <div className="setup-card">
          <label htmlFor="setup-lang">Language</label>
          <select
            id="setup-lang"
            value={setupLang}
            onChange={(e) => setSetupLang(e.target.value as CalcLang)}
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>

          <label htmlFor="setup-pin">4-digit passcode</label>
          <input
            id="setup-pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="e.g. 2580"
            value={setupPin}
            onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />

          {setupError && <p className="setup-error">{setupError}</p>}
          <button type="button" onClick={completeSetup}>
            Save and open Calc Plus
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="calculator" aria-label="Calc Plus calculator">
      <h1>Calc Plus</h1>
      <output aria-live="polite">{display}</output>
      <section className="keypad" aria-label="Calculator keypad">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((key) => (
          <button key={key} onClick={() => press(key)}>
            {key}
          </button>
        ))}
        <button onClick={clear}>C</button>
        <button onClick={() => press('0')}>0</button>
        <button onClick={calculate} aria-label="equals">
          =
        </button>
      </section>
      <div className="operators" aria-label="Calculator operations">
        {['+', '-', '×', '÷'].map((key) => (
          <button key={key} onClick={() => chooseOperator(key)}>
            {key}
          </button>
        ))}
      </div>
      <p className="hint">Standard calculator</p>
    </main>
  );
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <CalcRoot />
    </StrictMode>,
  );
}
