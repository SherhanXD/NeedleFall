import { defineConfig } from '@playwright/test';

// Live-site checks only (no local web server). Usage:
//   NF_LIVE_URL=https://sherhanxd.github.io/NeedleFall/ npx playwright test -c playwright.live.config.ts
export default defineConfig({
  testDir: 'e2e',
  testMatch: 'live.spec.ts',
  outputDir: 'test-results/playwright-live',
  timeout: 45_000,
  reporter: [['list']],
  use: { channel: process.env.NF_PW_CHANNEL ?? 'msedge', headless: true },
});
