import type { ReactNode } from 'react';

type IconProps = { label?: string | undefined };

function Svg({ label, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      {children}
    </svg>
  );
}

export function IconNow() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" />
    </Svg>
  );
}

export function IconPlan() {
  return (
    <Svg>
      <path d="M8 7h10M8 12h10M8 17h6" />
      <path d="M5 7h.01M5 12h.01M5 17h.01" />
    </Svg>
  );
}

export function IconFind() {
  return (
    <Svg>
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4 4" />
    </Svg>
  );
}

export function IconMore() {
  return (
    <Svg>
      <circle cx="6" cy="12" r="1.4" fill="currentColor" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      <circle cx="18" cy="12" r="1.4" fill="currentColor" />
    </Svg>
  );
}

export function IconPhone() {
  return (
    <Svg>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </Svg>
  );
}

export function IconHeart() {
  return (
    <Svg>
      <path d="M12 18s-6-3.8-6-8a3.5 3.5 0 0 1 6-2 3.5 3.5 0 0 1 6 2c0 4.2-6 8-6 8z" />
    </Svg>
  );
}

export function IconScale() {
  return (
    <Svg>
      <path d="M12 4v16M6 8h12M7 8l-3 6h6L7 8zm10 0l-3 6h6l-3-6z" />
    </Svg>
  );
}

export function IconLock() {
  return (
    <Svg>
      <rect x="6" y="11" width="12" height="9" rx="1" />
      <path d="M9 11V8a3 3 0 0 1 6 0v3" />
    </Svg>
  );
}

export function IconPeople() {
  return (
    <Svg>
      <circle cx="9" cy="9" r="3" />
      <circle cx="16" cy="10" r="2.4" />
      <path d="M4 18c.8-2.4 2.6-3.6 5-3.6s4.2 1.2 5 3.6M14 18c.4-1.4 1.4-2.4 3-2.8" />
    </Svg>
  );
}

export function IconPass() {
  return (
    <Svg>
      <rect x="4" y="6" width="16" height="12" rx="1.5" />
      <path d="M8 10h8M8 14h5" />
    </Svg>
  );
}

export function IconGear() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4" />
    </Svg>
  );
}

export function IconShield() {
  return (
    <Svg>
      <path d="M12 4l7 3v5c0 4.2-2.8 7.2-7 9-4.2-1.8-7-4.8-7-9V7l7-3z" />
    </Svg>
  );
}

export function IconHome() {
  return (
    <Svg>
      <path d="M4 11.5 12 5l8 6.5V19H4z" />
    </Svg>
  );
}

export function IconClinic() {
  return (
    <Svg>
      <rect x="5" y="9" width="14" height="11" />
      <path d="M9 9V6h6v3M12 13v4M10 15h4" />
    </Svg>
  );
}

export function IconBed() {
  return (
    <Svg>
      <path d="M4 17v-4h16v4M4 13V9h7a4 4 0 0 1 4 4" />
    </Svg>
  );
}

export function IconBalance() {
  return (
    <Svg>
      <path d="M12 5v14M5 9h14" />
    </Svg>
  );
}
