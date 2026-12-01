// First-time judge flow at 1366×768 and 390 px. Saves one screenshot per step to $NF_SHOTS_DIR (default test-results/judge).
// Used for before/after comparison and submission screenshots. Fresh browser context = no prior session state.
import { expect, test } from '@playwright/test';

const DIR = process.env.NF_SHOTS_DIR ?? 'test-results/judge';
const SIZES = [
  { name: 'desktop', width: 1366, height: 768 },
  { name: 'phone', width: 390, height: 844 },
];

for (const s of SIZES) {
  test(`judge flow ${s.name}`, async ({ page }) => {
    const shot = (n: string, full = false) => page.screenshot({ path: `${DIR}/${s.name}-${n}.png`, fullPage: full });
    await page.setViewportSize({ width: s.width, height: s.height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('#/sort');
    await shot('01-opening');
    await page.getByRole('button', { name: 'Lift the deck' }).click();
    await expect(page.getByText('4 of 30 cards matched.').first()).toBeVisible();
    await shot('02-first-lift');
    await page.getByRole('button', { name: /, released$/ }).first().click();
    await shot('03-inspect-released');
    await page.keyboard.press('Escape');
    const held = page.getByRole('button', { name: /held by the interpreter rod$/i }).first();
    if (!(await held.isVisible())) await page.getByText('Held by the Interpreter rod').first().click();
    await held.click();
    await shot('04-inspect-held');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Remove the Interpreter rod' }).click();
    await shot('05-query-changed');
    await page.getByRole('button', { name: 'Lift the deck' }).click();
    await expect(page.getByText('11 of 30 cards matched.').first()).toBeVisible();
    await shot('06-ride-only');
    await page.goto('#/sort?deck=practice');
    await shot('07-practice-predict');
    await page.getByRole('button', { name: 'Yes, it will fall' }).click();
    await page.getByRole('button', { name: 'Lift the deck' }).click();
    await expect(page.getByText(/You predicted/)).toBeVisible();
    await shot('08-practice-lifted');
    await page.goto('#/kit');
    await shot('09-make-a-kit', true);
    await page.goto('#/print/calibration');
    await shot('10-print-calibration');
    await page.goto('#/reconcile');
    await shot('11-reconcile', true);
  });
}
