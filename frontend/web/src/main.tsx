import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadSecondaryModule } from './boot.js';
import './index.css';

const CONFIGURED_KEY = 'calc_plus_configured';
const PIN_KEY = 'calc_plus_pin';
const LANG_KEY = 'calc_plus_lang';

type CalcLang = 'en' | 'am' | 'om' | 'ti';

const AMHARIC_MONTHS = ['መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜን'];
const AMHARIC_NUMBER_WORDS: Record<number, string> = { 1: 'አንድ', 2: 'ሁለት', 3: 'ሦስት', 4: 'አራት', 5: 'አምስት', 6: 'ስድስት', 7: 'ሰባት', 8: 'ስምንት', 9: 'ዘጠኝ' };

function toEthiopicNumerals(value: number | string): string {
  const digits: Record<string, string> = { '0': '፡', '1': '፩', '2': '፪', '3': '፫', '4': '፬', '5': '፭', '6': '፮', '7': '፯', '8': '፰', '9': '፱' };
  return String(value).replace(/[0-9]/g, (digit) => digits[digit] ?? digit);
}

function LocalizedCalendar({ language, onContinue }: { language: CalcLang; onContinue: () => void }) {
  const isAmharic = language === 'am';
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = isAmharic ? 0 : new Date(year, month, 1).getDay();
  const days = Array.from({ length: isAmharic ? 30 : daysInMonth }, (_, index) => index + 1);
  const weekdays = isAmharic ? ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthLabel = isAmharic ? new Intl.DateTimeFormat('am-ET-u-ca-ethiopic', { month: 'long', year: 'numeric' }).format(now) : new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now);
  const today = isAmharic ? Math.min(now.getDate(), 30) : now.getDate();
  const label = isAmharic ? {
    title: 'የቀን መቁጠሪያ', subtitle: 'በቋንቋዎ የተዘጋጀ የሙከራ የቀን መቁጠሪያ', today: 'ዛሬ', continue: 'ወደ Calc Plus ይቀጥሉ', previous: 'ያለፈው ወር', next: 'የሚቀጥለው ወር', legend: '፪ = ሁለት', demo: 'የሙከራ ማሳያ'
  } : {
    title: 'Calendar', subtitle: 'Your calendar is ready in the selected language.', today: 'Today', continue: 'Continue to Calc Plus', previous: 'Previous month', next: 'Next month', legend: 'Standard numerals: 1, 2, 3', demo: 'Demo calendar'
  };
  return <main className="calculator calendar-screen" aria-label={label.title} lang={isAmharic ? 'am' : 'en'}>
    <div className="calendar-header"><span className="calendar-badge">{label.demo}</span><h1>{label.title}</h1><p className="hint">{label.subtitle}</p></div>
    <section className="calendar-card" aria-label={monthLabel}>
      <div className="calendar-toolbar"><button type="button" aria-label={label.previous}>‹</button><strong>{monthLabel}</strong><button type="button" aria-label={label.next}>›</button></div>
      <div className="calendar-weekdays">{weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
      <div className="calendar-grid">{Array.from({ length: firstDay }, (_, index) => <span className="calendar-empty" key={`empty-${index}`} />)}{days.map((day) => <button type="button" className={day === today ? 'calendar-day today' : 'calendar-day'} key={day} aria-label={`${isAmharic ? toEthiopicNumerals(day) : day}${day === today ? `, ${label.today}` : ''}`}><span>{isAmharic ? toEthiopicNumerals(day) : day}</span></button>)}</div>
      <div className="calendar-legend"><span className="today-dot" />{label.today}<span className="amharic-number">{label.legend}</span></div>
    </section>
    <button type="button" className="calendar-continue" onClick={onContinue}>{label.continue}</button>
  </main>;
}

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
  const [showCalendar, setShowCalendar] = useState(false);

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
    setShowCalendar(true);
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

  if (showCalendar) {
    return <LocalizedCalendar language={setupLang} onContinue={() => setShowCalendar(false)} />;
  }

  if (!configured) {
    const setupCopy = setupLang === 'am'
      ? { title: 'Calc Plus ማዘጋጃ', prompt: 'ቋንቋዎን እና ባለ 4 አሃዝ የይለፍ ቃልዎን ይምረጡ።', language: 'ቋንቋ', password: 'ባለ 4 አሃዝ የይለፍ ቃል', placeholder: 'ለምሳሌ 2580', save: 'አስቀምጥ እና ቀን መቁጠሪያውን ክፈት' }
      : { title: 'Calc Plus', prompt: 'Choose your language and a 4-digit passcode.', language: 'Language', password: '4-digit passcode', placeholder: 'e.g. 2580', save: 'Save and open calendar' };
    return (
      <main className="calculator" aria-label={setupCopy.title}>
        <h1>{setupCopy.title}</h1>
        <p className="hint">{setupCopy.prompt}</p>
        <div className="setup-card">
          <label htmlFor="setup-lang">{setupCopy.language}</label>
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

          <label htmlFor="setup-pin">{setupCopy.password}</label>
          <input
            id="setup-pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder={setupCopy.placeholder}
            value={setupPin}
            onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />

          {setupError && <p className="setup-error">{setupError}</p>}
          <button type="button" onClick={completeSetup}>
            {setupCopy.save}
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
