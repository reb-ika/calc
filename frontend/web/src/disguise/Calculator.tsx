import { useMemo, useState } from 'react';
import './calc.css';

const KEYS = [
  'C',
  '±',
  '%',
  '÷',
  '7',
  '8',
  '9',
  '×',
  '4',
  '5',
  '6',
  '−',
  '1',
  '2',
  '3',
  '+',
  '0',
  '.',
  '=',
] as const;

function compute(left: number, op: string, right: number): number {
  switch (op) {
    case '+':
      return left + right;
    case '−':
      return left - right;
    case '×':
      return left * right;
    case '÷':
      return right === 0 ? Number.NaN : left / right;
    default:
      return right;
  }
}

function format(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const text = n.toPrecision(10);
  return String(Number(text));
}

export function Calculator({ onUnlock }: { onUnlock: () => void }) {
  const [buffer, setBuffer] = useState('0');
  const [expr, setExpr] = useState('');
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);

  const opClass = useMemo(
    () => new Set(['÷', '×', '−', '+', '=', 'C', '±', '%']),
    [],
  );

  function inputDigit(d: string) {
    setBuffer((cur) => {
      if (fresh || cur === '0') return d;
      if (cur === '-0') return `-${d}`;
      return `${cur}${d}`.slice(0, 14);
    });
    setFresh(false);
  }

  function inputDot() {
    setBuffer((cur) => {
      if (fresh) return '0.';
      if (cur.includes('.')) return cur;
      return `${cur}.`;
    });
    setFresh(false);
  }

  function applyOp(next: string) {
    const value = Number(buffer);
    if (stored !== null && op && !fresh) {
      const result = compute(stored, op, value);
      setStored(result);
      setBuffer(format(result));
      setExpr(`${format(result)} ${next}`);
    } else {
      setStored(value);
      setExpr(`${buffer} ${next}`);
    }
    setOp(next);
    setFresh(true);
  }

  function equals() {
    if (buffer === '2580' && stored === null) {
      onUnlock();
      return;
    }
    if (stored === null || !op) {
      setExpr(`${buffer} =`);
      return;
    }
    const result = compute(stored, op, Number(buffer));
    setExpr(`${format(stored)} ${op} ${buffer} =`);
    setBuffer(format(result));
    setStored(null);
    setOp(null);
    setFresh(true);
  }

  function onKey(key: string) {
    if (key >= '0' && key <= '9') {
      inputDigit(key);
      return;
    }
    if (key === '.') {
      inputDot();
      return;
    }
    if (key === 'C') {
      setBuffer('0');
      setExpr('');
      setStored(null);
      setOp(null);
      setFresh(true);
      return;
    }
    if (key === '±') {
      setBuffer((cur) => (cur.startsWith('-') ? cur.slice(1) : cur === '0' ? cur : `-${cur}`));
      return;
    }
    if (key === '%') {
      setBuffer((cur) => format(Number(cur) / 100));
      setFresh(true);
      return;
    }
    if (key === '=') {
      equals();
      return;
    }
    applyOp(key);
  }

  return (
    <main className="calc-root">
      <div className="calc-shell">
        <header className="calc-brand">
          <strong>Calc Plus</strong>
          <span>Basic</span>
        </header>
        <section className="calc-display" aria-live="polite">
          <div className="calc-expr">{expr}</div>
          <div className="calc-value">{buffer}</div>
        </section>
        <div className="calc-pad">
          {KEYS.map((key) => {
            const wide = key === '0';
            const kind =
              key === '=' ? 'eq' : key === 'C' || key === '±' || key === '%' ? 'fn' : opClass.has(key) ? 'op' : '';
            return (
              <button
                key={key}
                type="button"
                className={`calc-key${wide ? ' calc-key-wide' : ''}${kind === 'op' ? ' calc-key-op' : ''}${kind === 'eq' ? ' calc-key-eq' : ''}${kind === 'fn' ? ' calc-key-fn' : ''}`}
                onClick={() => onKey(key)}
              >
                {key}
              </button>
            );
          })}
        </div>
        <footer className="calc-foot">
          <span>v1.2</span>
          <span>Local</span>
        </footer>
      </div>
    </main>
  );
}
