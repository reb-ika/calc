import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('@safe-path/ui', () => {
  it('renders a placeholder element in jsdom', () => {
    render(<div data-testid="ui-placeholder">UI Placeholder</div>);
    expect(screen.getByTestId('ui-placeholder').textContent).toBe('UI Placeholder');
  });
});
