import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProtectedApp from './app/index.js';
import { toEthiopicDate } from './disguise/EthCalendar/ethiopic.js';
import { MeskeremApp } from './disguise/EthCalendar/MeskeremApp.js';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  afterEach(() => cleanup());

  it('converts Gregorian dates accurately to the 13-month Ethiopian calendar', () => {
    const eth = toEthiopicDate(new Date(2026, 8, 26)); // September 26, 2026
    expect(eth).toEqual({ year: 2019, month: 1, day: 16 }); // Meskerem 16, 2019
  });

  it('renders setup, then opens the Meskerem period tracker UI', () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Meskerem')).toBeTruthy();
    expect(screen.getByLabelText('Language')).toBeTruthy();
    expect(screen.getByLabelText('4-digit passcode')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('4-digit passcode'), { target: { value: '1234' } });
    fireEvent.click(screen.getByText('Save and open calendar'));

    expect(screen.getByText('Calendar')).toBeTruthy();
    expect(screen.getByText('Period in 8 days')).toBeTruthy();
    expect(document.querySelector('.meskerem-shell')?.getAttribute('data-theme')).toBe('night');
    expect(screen.getByRole('button', { name: 'Ethiopian (13 mo)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Today' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Calendar options' })).toBeTruthy();
    expect(localStorage.getItem('calc_plus_pin')).toBe('1234');
  });

  it('unlocks immediately when typing the 4-digit passcode on the keyboard', () => {
    const onUnlock = vi.fn();
    render(<MeskeremApp initialLanguage="en" pin="2580" onUnlock={onUnlock} />);

    fireEvent.keyDown(window, { key: '2' });
    fireEvent.keyDown(window, { key: '5' });
    fireEvent.keyDown(window, { key: '8' });
    fireEvent.keyDown(window, { key: '0' });

    expect(onUnlock).toHaveBeenCalledTimes(1);
  });

  it('switches calendar modes, logs a cycle entry, and unlocks via dialog keypad', () => {
    localStorage.setItem('meskerem_configured', '1');
    localStorage.setItem('calc_plus_pin', '1234');
    localStorage.setItem('calc_plus_lang', 'en');
    render(<CalcRoot />);

    fireEvent.click(screen.getByRole('button', { name: 'Ethiopian (13 mo)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));

    fireEvent.click(screen.getByRole('button', { name: 'Log' }));
    fireEvent.click(screen.getByRole('button', { name: 'Light' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save entry' }));
    expect(screen.getByText('Entry saved')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Insights' }));
    expect(screen.getByText('Cycle insights')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Calendar options' }));
    const keypad = screen.getByRole('group', { name: 'Passcode keypad' });
    fireEvent.click(keypad.querySelectorAll('button')[0]!); // 1
    fireEvent.click(keypad.querySelectorAll('button')[1]!); // 2
    fireEvent.click(keypad.querySelectorAll('button')[2]!); // 3
    fireEvent.click(keypad.querySelectorAll('button')[3]!); // 4 -> auto-unlocks
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens ProtectedApp with 72h popup, Help Chat first, AI replies, and working light mode', () => {
    localStorage.setItem('meskerem_theme', 'light');
    render(<ProtectedApp />);

    expect(document.querySelector('.protected')?.getAttribute('data-theme')).toBe('light');
    expect(screen.getByRole('heading', { name: 'Has 72 hours passed?' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'No — within 72 hours' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Help Chat' })).toBeTruthy();
    expect(screen.getByText(/Within 72-hour care window/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Message AI helper'), {
      target: { value: 'I just want to talk' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText(/You do not have to carry everything at once/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to night mode' }));
    expect(document.querySelector('.protected')?.getAttribute('data-theme')).toBe('night');
  });
});
