import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('calculator and protected app have no serious axe issues at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  const calcAxe = await new AxeBuilder({ page }).analyze();
  const calcSerious = calcAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(calcSerious, JSON.stringify(calcSerious, null, 2)).toEqual([]);

  await page.getByRole('button', { name: '2' }).click();
  await page.getByRole('button', { name: '5' }).click();
  await page.getByRole('button', { name: '8' }).click();
  await page.getByRole('button', { name: '0' }).click();
  await page.getByRole('button', { name: '=' }).click();
  await expect(page.getByRole('heading', { name: 'Right now' })).toBeVisible();

  const appAxe = await new AxeBuilder({ page }).analyze();
  const appSerious = appAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(appSerious, JSON.stringify(appSerious, null, 2)).toEqual([]);
});
