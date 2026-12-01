// Live-site check: NF_LIVE_URL=https://sherhanxd.github.io/NeedleFall/ npx playwright test -c playwright.live.config.ts
// Fresh browser context (signed out, no cookies). Skipped unless NF_LIVE_URL is set.
import { expect, test } from '@playwright/test';

const URL = process.env.NF_LIVE_URL;
test.skip(!URL, 'set NF_LIVE_URL to run the live check');

test('live: #/sort first lift shows 4 of 30 matched and 2 set aside', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${URL}#/sort`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who requested a ride and an interpreter?');
  await page.getByRole('button', { name: 'Lift the deck' }).click();
  const slip = page.getByRole('region', { name: 'Result' });
  await expect(slip.getByText('4 of 30 cards matched.')).toBeVisible({ timeout: 10_000 });
  await expect(slip.getByText('2 set aside for review')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('4 of 30 cards matched. 2 set aside for review.');
  const font = await page.evaluate(() => document.fonts.check('16px "Fira Sans"'));
  expect(font, 'bundled Fira Sans loaded').toBe(true);
  expect(failed, 'no failed requests').toEqual([]);
  await page.screenshot({ path: 'test-results/live/sort-lifted.png' });
});

test('live: #/print/first-test opens with 2 Letter sheets', async ({ page }) => {
  await page.goto(`${URL}#/print/first-test`);
  await expect(page.locator('section.sheet')).toHaveCount(2);
  await expect(page.getByText('PRINT AT ACTUAL SIZE / 100%').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'First physical test: results form' })).toBeVisible();
  await page.screenshot({ path: 'test-results/live/print-first-test.png' });
});
