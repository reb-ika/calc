import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = join(process.cwd(), 'frontend/web/dist/assets');
const banned = /\b(violence|abuse|gbv|survivor|rape|shelter|assault)\b/i;
const ENTRY_LIMIT = 150 * 1024;
const APP_LIMIT = 300 * 1024;

if (!existsSync(dir)) {
  console.error('No frontend/web/dist/assets. Run pnpm --filter @safe-path/web build first.');
  process.exit(1);
}

const files = readdirSync(dir).filter((name) => name.endsWith('.js'));
const entries = files.filter((name) => name.startsWith('e-'));
if (entries.length === 0) {
  console.error('No entry bundle e-*.js found');
  process.exit(1);
}

let failed = false;
for (const name of entries) {
  const buf = readFileSync(join(dir, name));
  const text = buf.toString('utf8');
  const found = text.match(banned);
  if (found) {
    console.error(`${name} contains banned term: ${found[0]}`);
    failed = true;
  }
  const gzip = gzipSync(buf).length;
  console.log(`${name} gzip ${gzip} B (limit ${ENTRY_LIMIT})`);
  if (gzip > ENTRY_LIMIT) {
    console.error(`Entry gzip over 150 KB`);
    failed = true;
  }
}

for (const name of files.filter((item) => !item.startsWith('e-'))) {
  const buf = readFileSync(join(dir, name));
  const gzip = gzipSync(buf).length;
  console.log(`${name} gzip ${gzip} B (app limit ${APP_LIMIT})`);
  if (gzip > APP_LIMIT) {
    console.error(`${name} gzip over 300 KB`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log('Disguise and size check passed');
