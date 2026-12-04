import { NavLink, Outlet } from 'react-router-dom';
import { ThemeProvider } from '@safe-path/ui';
import { staffUser } from '../data.js';

const links = [
  { to: '/intake', label: 'Intake' },
  { to: '/referrals', label: 'Referrals' },
  { to: '/capacity', label: 'Capacity' },
  { to: '/gaps', label: 'Gaps' },
  { to: '/audit', label: 'Audit' },
];

export function PortalShell({ onExit }: { onExit: () => void }) {
  return (
    <ThemeProvider theme="light">
      <div className="min-h-dvh bg-bg text-ink lg:grid lg:grid-cols-[240px_1fr]">
        <header className="border-b border-border bg-surface px-4 py-3 lg:hidden">
          <p className="font-display">Institution Portal</p>
          <p className="text-[12px] uppercase tracking-[0.14em] text-muted">Synthetic demo</p>
          <nav className="mt-2 flex flex-wrap gap-2" aria-label="Sections">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex min-h-tap items-center px-3 ${isActive ? 'bg-sage text-on-sage' : 'border border-border'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <aside className="hidden border-r border-border bg-surface p-5 lg:flex lg:flex-col">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Staff desk</p>
          <p className="font-display text-xl">Institution Portal</p>
          <p className="mt-1 text-[12px] uppercase tracking-[0.14em] text-muted">Synthetic demo</p>
          <nav className="mt-8 grid gap-1" aria-label="Sections">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-h-tap items-center px-3 ${isActive ? 'bg-sage text-on-sage' : 'text-ink hover:bg-surface-2'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <p className="mt-auto pt-8 text-[0.9rem] text-muted">
            {staffUser.email}
            <br />
            {staffUser.role} · {staffUser.service}
          </p>
          <button type="button" className="mt-3 min-h-tap text-left text-primary" onClick={onExit}>
            Sign out
          </button>
        </aside>
        <div className="px-4 py-5 lg:px-8">
          <Outlet />
        </div>
      </div>
    </ThemeProvider>
  );
}
