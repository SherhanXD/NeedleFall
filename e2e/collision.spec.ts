// The 5N9-N57 short-ID collision, reproduced through the real UI (terminal Playwright + Edge).
// Kit A is printed, kit B is the edited draft; both print as 5N9-N57. Re-entry must pause.
import { expect, test } from '@playwright/test';

test('two real kits sharing 5N9-N57 pause re-entry in the browser', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('#/kit');
  await page.getByRole('button', { name: 'Start a blank kit' }).click();
  await page.getByLabel(/Kit title/).fill('Shelter A');
  await page.getByLabel('Question 1', { exact: true }).fill('Blanket 1157 requested?');
  await expect(page.getByText('5N9-N57').first()).toBeVisible();

  // "Print" kit A: the print button registers the kit (window.print is a no-op here).
  await page.evaluate(() => { window.print = () => {}; });
  await page.getByRole('link', { name: 'Calibration sheet', exact: true }).click();
  await page.evaluate(() => { window.print = () => {}; });
  await page.getByRole('button', { name: 'Print / Save as PDF' }).click();

  // Edit the draft into kit B; it still prints as 5N9-N57.
  await page.goto('#/kit');
  await page.getByLabel(/Kit title/).fill('Shelter B');
  await page.getByLabel('Question 1', { exact: true }).fill('Blanket 113772 requested?');
  await expect(page.getByText('5N9-N57').first()).toBeVisible();
  await expect(page.getByText(/This changes the hole mapping/)).toBeVisible();

  await page.goto('#/reconcile');
  await page.getByLabel('Kit ID (XXX-XXX)').fill('5N9-N57');
  await page.getByRole('button', { name: 'Find kit' }).click();
  const pause = page.getByRole('alertdialog');
  await expect(pause).toContainText('Two known kits share ID 5N9-N57. Re-entry is paused.');
  await expect(pause).toContainText('1 Blanket 1157 requested?');
  await expect(pause).toContainText('1 Blanket 113772 requested?');
  await page.screenshot({ path: 'test-results/screens/collision-5N9-N57-pause.png' });
  await pause.getByLabel("I can't tell").check();
  await pause.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Kit unresolved: two known kits share ID 5N9-N57/).first()).toBeVisible();
});
