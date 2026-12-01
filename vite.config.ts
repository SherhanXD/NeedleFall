/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Static build. VITE_BASE sets the public path for a hosted build, e.g. '/NeedleFall/' for
// https://sherhanxd.github.io/NeedleFall/ (set in .github/workflows/pages.yml). Without it the base is
// relative ('./'), so local preview, Playwright and the release zip work from any path.
const base = process.env.VITE_BASE || './';
if (base !== './' && !/^\/[A-Za-z0-9._-]+\/$/.test(base)) throw new Error(`VITE_BASE must look like /Repo/ (got ${base})`);

export default defineConfig({
  base,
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
