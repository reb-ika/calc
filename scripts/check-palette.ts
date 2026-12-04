import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', 'dist', '.git', 'playwright-report', 'test-results']);
const HEX = /#([0-9a-fA-F]{6})\b/g;

function walk(dir: string, acc: string[]): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, acc);
    else if (['.css', '.ts', '.tsx', '.js', '.jsx'].includes(extname(name))) acc.push(full);
  }
  return acc;
}

function hexToHs(hex: string): { h: number; s: number } {
  const n = Number.parseInt(hex, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: s * 100 };
}

const files = walk(ROOT, []);
const hits: string[] = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(HEX)) {
    const hex = match[1];
    if (!hex) continue;
    const { h, s } = hexToHs(hex);
    if (h >= 255 && h <= 345 && s > 10) {
      hits.push(`${file}: #${hex} hue ${h.toFixed(1)} sat ${s.toFixed(1)}`);
    }
  }
}

if (hits.length) {
  console.error('Palette check failed (purple/violet/pink family):\n' + hits.join('\n'));
  process.exit(1);
}

console.log(`Palette check passed (${files.length} files)`);
