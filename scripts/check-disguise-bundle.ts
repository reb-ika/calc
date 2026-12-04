// OWNER: Elsa & Sosi | TASK: B2 / B8
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const dist = join(process.cwd(), 'frontend', 'web', 'dist', 'assets');
const forbidden = /violence|abuse|gbv|survivor|rape|shelter|assault/i;
if (!existsSync(dist)) {
  console.error('Build first: frontend/web/dist is missing');
  process.exit(1);
}
const entries = readdirSync(dist).filter((file) => /^e-.*\.js$/.test(file));
if (entries.length !== 1) {
  console.error('Expected exactly one neutral entry bundle');
  process.exit(1);
}
const entry = readFileSync(join(dist, entries[0]!), 'utf8');
if (forbidden.test(entry)) {
  console.error('Sensitive term found in neutral entry bundle');
  process.exit(1);
}
console.log('Neutral entry bundle passed disguise check');
