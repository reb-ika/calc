// OWNER: Elsa & Sosi | TASK: B2
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';

export async function loadSecondaryModule(): Promise<void> {
  const { default: App } = await import('./app/index.js');
  const rootEl = document.getElementById('root');
  if (rootEl) createRoot(rootEl).render(createElement(App));
}
