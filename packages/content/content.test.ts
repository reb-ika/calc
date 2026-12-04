import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = dirname(fileURLToPath(import.meta.url));

describe('@safe-path/content', () => {
  it('keeps placeholder content arrays empty', () => {
    const raw = readFileSync(join(root, 'helplines.json'), 'utf8');
    expect(JSON.parse(raw)).toEqual([]);
  });
});
