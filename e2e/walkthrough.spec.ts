// V1 (E7): terminal browser walkthrough with Playwright + installed Edge (no browser MCP was available).
import { expect, test } from '@playwright/test';

test('phone 390 px: opening lift is in the first viewport; 4 of 30, with 2 set aside counted separately', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('#/sort');
  const lift = page.getByRole('button', { name: 'Lift the deck' });
  await expect(lift).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who requested a ride and an interpreter?');
  const noHScroll = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHScroll).toBe(true);
  await lift.click();
  const slip = page.getByRole('region', { name: 'Result' });
  await expect(slip.getByText('4 of 30 cards matched.')).toBeVisible();
  await expect(slip.getByText('Searched deck:')).toContainText('30 cards');
  await expect(slip.getByText('2 set aside for review')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('4 of 30 cards matched. 2 set aside for review.');
  await expect(page.getByRole('region', { name: 'Review tray' })).toContainText('(2)');
  await expect(page.getByRole('button', { name: /, released$/ })).toHaveCount(4);
});

test('keyboard only: lift, inspect, Escape returns focus, remove a rod, count clears, lift again', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('#/sort');
  let found = false;
  for (let i = 0; i < 15 && !found; i++) {
    await page.keyboard.press('Tab');
    found = await page.evaluate(() => document.activeElement?.textContent === 'Lift the deck');
  }
  expect(found).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByText('4 of 30 cards matched.').first()).toBeVisible();
  const tile = page.getByRole('button', { name: /, released$/ }).first();
  await tile.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Released: holes 1 and 2 are open.');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(tile).toBeFocused();
  await page.getByRole('button', { name: 'Remove the Interpreter rod' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who requested a ride?');
  await expect(page.getByText(/of 30 cards matched/)).toHaveCount(0);
  await expect(page.getByText('The question changed. Lift the deck to see who matches.')).toBeVisible();
  await page.getByRole('button', { name: 'Lift the deck' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('11 of 30 cards matched.').first()).toBeVisible();
});

test('fast repeated clicks give one lift; Reset during a lift restores the opening state with no stale count', async ({ page }) => {
  await page.goto('#/sort');
  const lift = page.getByRole('button', { name: /Lift the deck|Lifting…/ });
  for (let i = 0; i < 6; i++) await lift.click({ delay: 0 });
  await expect(page.getByText('4 of 30 cards matched.').first()).toBeVisible();
  await expect(page.getByRole('button', { name: /, released$/ })).toHaveCount(4);
  await page.getByRole('button', { name: 'Lift the deck' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await page.waitForTimeout(1800);
  await expect(page.getByText('Not lifted yet.')).toBeVisible();
  await expect(page.getByText(/cards matched/)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who requested a ride and an interpreter?');
  await expect(page.getByTestId('lift-why')).toContainText('A card falls only if it is cut open at both holes.');
});

test('reduced motion: the final state appears without travel animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('#/sort');
  const t0 = Date.now();
  await page.getByRole('button', { name: 'Lift the deck' }).click();
  await expect(page.getByText('4 of 30 cards matched.').first()).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(800);
  const duration = await page.$eval('.stack-card', (el) => getComputedStyle(el).transitionDuration);
  expect(duration.split(',').every((d) => parseFloat(d) === 0)).toBe(true);
});

test('with motion: the lift pauses at the top before the result appears', async ({ page }) => {
  await page.goto('#/sort');
  await page.getByRole('button', { name: 'Lift the deck' }).click();
  await expect(page.getByRole('button', { name: 'Lifting…' })).toBeVisible();
  await expect(page.getByText(/cards matched/)).toHaveCount(0);
  await expect(page.getByText('4 of 30 cards matched.').first()).toBeVisible({ timeout: 4000 });
});

test('network lost after load: the deck keeps working', async ({ page, context }) => {
  await page.goto('#/sort');
  await expect(page.getByRole('button', { name: 'Lift the deck' })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Lift the deck' }).click();
  await expect(page.getByText('4 of 30 cards matched.').first()).toBeVisible();
  await page.goto('#/print/calibration');
  await expect(page.getByText('PRINT AT ACTUAL SIZE / 100%').first()).toBeVisible();
  await context.setOffline(false);
});

test('print route, re-entry of the sample card, and export download', async ({ page }) => {
  await page.goto('#/reconcile');
  await page.getByRole('button', { name: 'Try the sample card' }).click();
  await page.getByRole('button', { name: 'Start record' }).click();
  const holes = ['Open', 'Intact (closed)', 'Intact (closed)', 'Open'];
  for (const [i, v] of holes.entries()) await page.getByRole('radiogroup', { name: `Hole ${i + 1}` }).getByText(v, { exact: true }).click();
  const answers = [['Answer 1 Ride requested?', 'Yes'], ['Answer 2 Interpreter requested?', 'Yes'], ['Answer 3 Water refill requested?', 'No'], ['Answer 4 Device charging requested?', 'Yes']];
  for (const [g, v] of answers) await page.getByRole('radiogroup', { name: g }).getByText(v, { exact: true }).click();
  await expect(page.getByText('Hole 2 is closed. The written answer is Yes.')).toBeVisible();
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByText('Saved card RC3.')).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export (JSON)' }).click()]);
  const json = JSON.parse(await (await download.createReadStream()).toArray().then((c) => Buffer.concat(c).toString('utf8')));
  expect(json.schemaVersion).toBe(1);
  expect(json.records[0]).toMatchObject({ cardId: 'RC3', written: ['yes', 'yes', 'no', 'yes'], holes: ['open', 'intact', 'intact', 'open'] });
  await expect(page.getByText('Unexported changes.')).toHaveCount(0);
});
