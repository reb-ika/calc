import { describe, expect, it } from 'vitest';
import { classify } from './index.js';

describe('@safe-path/nlp', () => {
  it('maps a menu choice with high confidence', () => {
    const out = classify({ menuId: 'medical', locale: 'en' });
    expect(out.category).toBe('care');
    expect(out.confidence).toBeGreaterThanOrEqual(0.75);
    expect(out.mode).toBe('proceed');
    expect(out.contentIds.length).toBeGreaterThan(0);
  });

  it('flags danger language and proceeds to helplines', () => {
    const out = classify({ text: 'I am not safe at home tonight' });
    expect(out.danger).toBe(true);
    expect(out.mode).toBe('proceed');
  });

  it('shows picture cards when unsure', () => {
    const out = classify({ text: 'asdfqwer' });
    expect(out.mode).toBe('pictures');
    expect(out.pictureCardIds.length).toBeGreaterThan(0);
  });
});
