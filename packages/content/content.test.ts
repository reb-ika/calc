import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { helplineRecords } from './src/index.js';

const root = dirname(fileURLToPath(import.meta.url));

describe('@safe-path/content', () => {
  it('lists public helplines including 991 and 7711', () => {
    const raw = JSON.parse(readFileSync(join(root, 'helplines.json'), 'utf8')) as Array<{ phone: string }>;
    expect(raw.map((row) => row.phone)).toEqual(expect.arrayContaining(['991', '7711']));
    expect(helplineRecords.length).toBeGreaterThan(0);
  });
});
