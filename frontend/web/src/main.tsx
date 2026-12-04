import { StrictMode, Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Calculator } from './disguise/Calculator.js';
import './disguise/calc.css';
import './index.css';

const ProtectedApp = lazy(() => import('./app/index.js'));

export function CalcRoot() {
  const [unlocked, setUnlocked] = useState(false);

  if (!unlocked) {
    return <Calculator onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <Suspense fallback={<main className="calc-root">Calc Plus</main>}>
      <ProtectedApp />
    </Suspense>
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
