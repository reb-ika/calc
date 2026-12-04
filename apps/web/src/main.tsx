import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadSecondaryModule } from './boot.js';
import './index.css';

export function CalcRoot() {
  return <main>Calc Plus</main>;
}

if (typeof window !== 'undefined' && window.location.hash === '#__boot') {
  void loadSecondaryModule();
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <CalcRoot />
    </StrictMode>,
  );
}
