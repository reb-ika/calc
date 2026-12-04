import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadSecondaryModule } from './boot.js';
import './index.css';

export function CalcRoot() {
  const [display, setDisplay] = useState('0');
  const [code, setCode] = useState('');
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [startsNewNumber, setStartsNewNumber] = useState(false);
  const press = (value: string) => {
    setDisplay((current) => startsNewNumber || current === '0' ? value : current + value);
    setCode((current) => current.length < 4 ? current + value : current);
    setStartsNewNumber(false);
  };
  const clear = () => { setDisplay('0'); setCode(''); setStoredValue(null); setOperator(null); setStartsNewNumber(false); };
  const chooseOperator = (nextOperator: string) => {
    const currentValue = Number(display);
    if (!Number.isFinite(currentValue)) return;
    setStoredValue(currentValue); setOperator(nextOperator); setStartsNewNumber(true); setCode('');
  };
  const calculate = () => {
    if (code === '2580') { window.history.replaceState(null, '', window.location.pathname + window.location.search); void loadSecondaryModule(); return; }
    if (storedValue === null || operator === null) { setCode(''); return; }
    const currentValue = Number(display);
    const result = operator === '+' ? storedValue + currentValue : operator === '-' ? storedValue - currentValue : operator === '×' ? storedValue * currentValue : currentValue === 0 ? NaN : storedValue / currentValue;
    setDisplay(Number.isFinite(result) ? String(result) : 'Error'); setStoredValue(null); setOperator(null); setStartsNewNumber(true); setCode('');
  };
  return <main className="calculator" aria-label="Calc Plus calculator">
    <h1>Calc Plus</h1><output aria-live="polite">{display}</output>
    <section className="keypad" aria-label="Calculator keypad">
      {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((key) => <button key={key} onClick={() => press(key)}>{key}</button>)}
      <button onClick={clear}>C</button><button onClick={() => press('0')}>0</button><button onClick={calculate} aria-label="equals">=</button>
    </section><div className="operators" aria-label="Calculator operations">{['+', '-', '×', '÷'].map((key) => <button key={key} onClick={() => chooseOperator(key)}>{key}</button>)}</div><p className="hint">Standard calculator</p>
  </main>;
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <CalcRoot />
    </StrictMode>,
  );
}
