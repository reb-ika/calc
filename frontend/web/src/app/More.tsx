import { Card } from '@safe-path/ui';
import { Link } from 'react-router-dom';
import {
  IconGear,
  IconHeart,
  IconLock,
  IconPass,
  IconPeople,
  IconPhone,
  IconScale,
  IconShield,
} from './icons.js';

const links = [
  { to: '/care', label: 'Care cards', icon: <IconHeart /> },
  { to: '/rights', label: 'Rights cards', icon: <IconScale /> },
  { to: '/tech', label: 'Device safety', icon: <IconPhone /> },
  { to: '/passport', label: 'Referral passport', icon: <IconPass /> },
  { to: '/helper', label: 'Trusted circle', icon: <IconPeople /> },
  { to: '/vault', label: 'Vault', icon: <IconLock /> },
  { to: '/trust', label: 'Limits and storage', icon: <IconShield /> },
  { to: '/settings', label: 'Settings', icon: <IconGear /> },
  { to: '/emergency', label: 'Helplines', icon: <IconPhone /> },
  { to: '/triage', label: 'More questions', icon: <IconHeart /> },
];

export function More() {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="font-display text-[1.45rem]">More</h1>
      {links.map((item) => (
        <Link key={item.to} to={item.to} className="block">
          <Card tone="none" className="flex min-h-tap items-center gap-3">
            <span className="text-primary">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </Card>
        </Link>
      ))}
    </div>
  );
}
