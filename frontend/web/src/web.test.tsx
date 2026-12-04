import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  it('renders first-time passcode and language setup, then neutral Calc Plus calculator', () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Calc Plus')).toBeTruthy();
    expect(screen.getByLabelText('Language')).toBeTruthy();
    expect(screen.getByLabelText('4-digit passcode')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('4-digit passcode'), { target: { value: '1234' } });
    fireEvent.click(screen.getByText('Save and open Calc Plus'));

    expect(screen.getByText('Standard calculator')).toBeTruthy();
    expect(localStorage.getItem('calc_plus_pin')).toBe('1234');
  });
});
