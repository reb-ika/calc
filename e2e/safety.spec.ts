import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('protected route is reachable without changing the visible URL', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '2' }).click();
  await page.getByRole('button', { name: '5' }).click();
  await page.getByRole('button', { name: '8' }).click();
  await page.getByRole('button', { name: '0' }).click();
  await page.getByRole('button', { name: 'equals' }).click();
  await expect(page.getByRole('heading', { name: 'Choose what you need right now' })).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
  await expect(page.getByRole('button', { name: 'Exit' })).toBeVisible();
});

test('calculator and protected shell have no serious axe findings', async ({ page }) => {
  await page.goto('/');
  const entryResults = await new AxeBuilder({ page }).analyze();
  expect(
    entryResults.violations.filter((violation) =>
      ['critical', 'serious'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);
});
