import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProtectedApp from './app/index.js';
import { CycleApp } from './disguise/EthCalendar/CycleApp.js';
import { toEthiopicDate } from './disguise/EthCalendar/ethiopic.js';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  afterEach(() => cleanup());

  it('converts Gregorian dates accurately to the 13-month Ethiopian calendar', () => {
    const eth = toEthiopicDate(new Date(2026, 8, 26)); // September 26, 2026
    expect(eth).toEqual({ year: 2019, month: 1, day: 16 });
  });

  it('renders setup without Meskerem brand, and calendar without EN/Am toggle or settings link', () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Cycle Care')).toBeTruthy();
    expect(screen.queryByText(/Meskerem/i)).toBeNull();

    fireEvent.change(screen.getByLabelText('4-digit passcode'), { target: { value: '1234' } });
    fireEvent.click(screen.getByText('Save and open calendar'));

    expect(screen.getByText('Calendar')).toBeTruthy();
    expect(screen.getByText('Period in 8 days')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'EN' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'አማ' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Calendar options' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Insights' }));
    expect(screen.queryByRole('button', { name: 'Change passcode or language' })).toBeNull();
  });

  it('unlocks when tapping calendar day numbers (including day 10 for 0) or typing on keyboard', () => {
    const onUnlockTap = vi.fn();
    render(<CycleApp initialLanguage="en" pin="2580" onUnlock={onUnlockTap} />);

    fireEvent.click(screen.getByRole('button', { name: 'Day 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 8' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 10' })); // 10 -> 0
    expect(onUnlockTap).toHaveBeenCalledTimes(1);

    cleanup();
    const onUnlockKey = vi.fn();
    render(<CycleApp initialLanguage="en" pin="1234" onUnlock={onUnlockKey} />);
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '2' });
    fireEvent.keyDown(window, { key: '3' });
    fireEvent.keyDown(window, { key: '4' });
    expect(onUnlockKey).toHaveBeenCalledTimes(1);
  });

  it('silently detects location for report, renders 2-col Help Chat, Support rows, and More settings', () => {
    localStorage.setItem('cycle_theme', 'light');
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (success: PositionCallback) =>
          success({
            coords: { latitude: 7.05, longitude: 38.48 } as GeolocationCoordinates,
            timestamp: Date.now(),
          } as GeolocationPosition),
      },
    });

    render(<ProtectedApp />);

    expect(document.querySelector('.protected')?.getAttribute('data-theme')).toBe('light');
    expect(screen.getByRole('heading', { name: 'Has 72 hours passed?' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'No — within 72 hours' }));
    expect(screen.getByRole('heading', { name: 'Help Chat' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Call 7711' })).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Message AI helper'), {
      target: { value: 'I feel unsafe at home' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.queryByText(/\b991\b/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Yes, prepare report' }));
    expect(screen.getByText('Prepared Confidential Report')).toBeTruthy();
    expect(screen.getByText(/Hawassa, Ethiopia/)).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'Support' })[0]!);
    expect(
      screen.getByRole('heading', { name: 'Gandhi Memorial Hospital One-Stop Center' }),
    ).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'View details' }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('button', { name: 'More' })[0]!);
    expect(screen.getByLabelText('Language')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Change 4-digit passcode'), {
      target: { value: '4321' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save passcode' }));
    expect(screen.getByText('Passcode updated.')).toBeTruthy();
    expect(localStorage.getItem('calc_plus_pin')).toBe('4321');
  });
});
