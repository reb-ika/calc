import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toEthiopicDate } from './disguise/EthCalendar/ethiopic.js';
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

  it('switches calendar modes, logs a cycle entry, and unlocks with the configured passcode', () => {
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
    fireEvent.change(screen.getByRole('dialog').querySelector('input')!, {
      target: { value: '1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
