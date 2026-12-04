import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  afterEach(() => cleanup());

  it('renders setup, then the localized calendar with a protected options entry', () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Calc Plus')).toBeTruthy();
    expect(screen.getByLabelText('Language')).toBeTruthy();
    expect(screen.getByLabelText('4-digit passcode')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('4-digit passcode'), { target: { value: '1234' } });
    fireEvent.click(screen.getByText('Save and open calendar'));

    expect(screen.getByText('Calendar')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Today' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Calendar options' })).toBeTruthy();
    expect(localStorage.getItem('calc_plus_pin')).toBe('1234');
  });

  it('navigates months and opens the protected area with the configured passcode', () => {
    localStorage.setItem('calc_plus_configured', '1');
    localStorage.setItem('calc_plus_pin', '1234');
    localStorage.setItem('calc_plus_lang', 'en');
    render(<CalcRoot />);
    const month = screen.getByRole('region', {
      name: /December|January|February|March|April|May|June|July|August|September|October|November/,
    });
    expect(month).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Calendar options' }));
    fireEvent.change(screen.getByRole('dialog').querySelector('input')!, {
      target: { value: '1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
