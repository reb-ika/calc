import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@safe-path/ui': path.resolve(root, '../../packages/ui/src/index.ts'),
      '@safe-path/content': path.resolve(root, '../../packages/content/src/index.ts'),
      '@safe-path/nlp': path.resolve(root, '../../packages/nlp/src/index.ts'),
      '@safe-path/shared': path.resolve(root, '../../packages/shared/src/index.ts'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/e-[hash].js',
        chunkFileNames: 'assets/c-[hash].js',
        assetFileNames: 'assets/a-[hash][extname]',
        manualChunks(id) {
          if (id.includes('/src/app/') || id.includes('packages/content') || id.includes('packages/nlp')) {
            return 'app';
          }
          return undefined;
        },
      },
    },
  },
});
