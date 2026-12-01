// Screenshots of the main screens at both target sizes (R19.6, design §17.5). Reduced motion for still frames.
import { test } from '@playwright/test';

const SIZES = [
  { name: 'desktop', width: 1366, height: 768 },
  { name: 'phone', width: 390, height: 844 },
];

test('print documents on screen (first-test packet and calibration)', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 1200 });
  for (const d of ['first-test', 'calibration']) {
    await page.goto(`#/print/${d}`);
    await page.waitForSelector('section.sheet');
    await page.screenshot({ path: `test-results/screens/print-${d}.png`, fullPage: true });
  }
});

for (const s of SIZES) {
  test(`screens ${s.name}`, async ({ page }) => {
    await page.setViewportSize({ width: s.width, height: s.height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('#/sort');
    await page.screenshot({ path: `test-results/screens/${s.name}-sort-ready.png` });
    await page.getByRole('button', { name: 'Lift the deck' }).click();
    await page.getByText('4 of 30 cards matched.').first().waitFor();
    await page.screenshot({ path: `test-results/screens/${s.name}-sort-lifted.png` });
    await page.getByRole('button', { name: /, released$/ }).first().click();
    await page.screenshot({ path: `test-results/screens/${s.name}-inspect.png` });
    await page.keyboard.press('Escape');
    await page.goto('#/sort?deck=abc');
    await page.getByRole('button', { name: 'Lift the deck' }).click();
    await page.waitForTimeout(100);
    await page.screenshot({ path: `test-results/screens/${s.name}-abc-lifted.png` });
    await page.goto('#/kit');
    await page.screenshot({ path: `test-results/screens/${s.name}-kit.png`, fullPage: true });
    await page.goto('#/reconcile');
    await page.screenshot({ path: `test-results/screens/${s.name}-reconcile.png`, fullPage: true });
  });
}
