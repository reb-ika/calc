import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@safe-path/shared': path.resolve(root, '../shared/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
  },
});
