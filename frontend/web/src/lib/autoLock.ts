import { quickExit } from './quickExit.js';

const IDLE_MS = 5 * 60 * 1000;

export function initAutoLock(): () => void {
  let timer = window.setTimeout(quickExit, IDLE_MS);
  const bump = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(quickExit, IDLE_MS);
  };
  const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart'];
  for (const event of events) window.addEventListener(event, bump);
  return () => {
    window.clearTimeout(timer);
    for (const event of events) window.removeEventListener(event, bump);
  };
}
