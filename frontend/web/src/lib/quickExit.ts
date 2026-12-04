export function quickExit(): void {
  try {
    sessionStorage.clear();
  } catch {
    /* ignore */
  }
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.replace(next || '/');
}
