import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  it('renders neutral Calc Plus text', () => {
    render(<CalcRoot />);
    expect(screen.getByText('Calc Plus')).toBeTruthy();
  });
});
