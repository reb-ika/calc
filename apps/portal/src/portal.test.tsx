import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PortalApp } from './App.js';

describe('@safe-path/portal', () => {
  it('renders synthetic demo placeholder', () => {
    render(<PortalApp />);
    expect(screen.getByText('Institution Portal (SYNTHETIC DEMO)')).toBeTruthy();
  });
});
