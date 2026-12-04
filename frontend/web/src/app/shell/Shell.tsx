import { NavLink, Outlet } from 'react-router-dom';
import { SyntheticBadge, ThemeProvider } from '@safe-path/ui';
import { useEffect } from 'react';
import { initAutoLock } from '../../lib/autoLock.js';
import { quickExit } from '../../lib/quickExit.js';
import { resolveTheme, useUi } from '../../state/ui.js';
import { IconFind, IconMore, IconNow, IconPlan } from '../icons.js';
import { HelplineBar } from './HelplineBar.js';
import { TranslationNotice } from '../content-card.js';

const nav = [
  { to: '/now', label: 'Now', icon: <IconNow /> },
  { to: '/plan', label: 'Plan', icon: <IconPlan /> },
  { to: '/find', label: 'Find', icon: <IconFind /> },
  { to: '/more', label: 'More', icon: <IconMore /> },
];

export function Shell() {
  const themePref = useUi((s) => s.themePref);
  const largeText = useUi((s) => s.largeText);
  const pictureOnly = useUi((s) => s.pictureOnly);
  const locale = useUi((s) => s.locale);
  const theme = resolveTheme(themePref);

  useEffect(() => initAutoLock(), []);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
    document.documentElement.classList.toggle('picture-only', pictureOnly);
    document.documentElement.lang = locale === 'en' ? 'en' : locale;
    return () => {
      document.documentElement.classList.remove('large-text', 'picture-only');
      document.documentElement.lang = 'en';
    };
  }, [largeText, pictureOnly, locale]);

  return (
    <ThemeProvider theme={theme} largeText={largeText}>
      <div className="mx-auto flex min-h-dvh max-w-column flex-col bg-bg">
        <header className="sticky top-0 z-20 flex items-stretch border-b border-border bg-bg">
          <div className="min-w-0 flex-1">
            <HelplineBar />
          </div>
          <button
            type="button"
            className="min-h-exit min-w-exit shrink-0 border-l border-border bg-surface-2 font-display text-[0.95rem]"
            onClick={() => quickExit()}
          >
            Exit
          </button>
        </header>
        <main className="flex-1 px-4 pb-28 pt-4">
          <p className="mb-3">
            <SyntheticBadge />
          </p>
          <TranslationNotice />
          <Outlet />
        </main>
        <nav
          className="fixed bottom-0 left-1/2 z-20 w-full max-w-column -translate-x-1/2 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
          aria-label="Primary"
        >
          <ul className="grid grid-cols-4">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex min-h-tap flex-col items-center justify-center gap-1 text-[12px] ${isActive ? 'text-primary' : 'text-muted'}`
                  }
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </ThemeProvider>
  );
}
