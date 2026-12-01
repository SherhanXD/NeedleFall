import { defineConfig } from '@playwright/test';

// Terminal browser verification against the production build (vite preview).
// Uses the installed Microsoft Edge (channel 'msedge'); no browser download needed.
export default defineConfig({
  testDir: 'e2e',
  // Own folder: Playwright empties its outputDir on every run, so keep it away from other test-results/ files.
  outputDir: 'test-results/playwright',
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/',
    channel: process.env.NF_PW_CHANNEL ?? 'msedge',
    headless: true,
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
