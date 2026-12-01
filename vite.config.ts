/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Static build. Relative base so dist/ works from any static host path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // One bundle, no lazy chunks: nothing to fetch after the first load (R21.5).
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    setupFiles: ['tests/setup.ts'],
    // Long jsdom UI flows can exceed the 5 s default on a busy machine (seen in the final pass: 3 timeouts, 0 assertion failures).
    testTimeout: 20_000,
  },
});
