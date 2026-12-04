import { expect, test } from '@playwright/test';

test('unlocks from Calc Plus, shows Right Now, then Exit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Calc Plus')).toBeVisible();
  await page.getByRole('button', { name: '2' }).click();
  await page.getByRole('button', { name: '5' }).click();
  await page.getByRole('button', { name: '8' }).click();
  await page.getByRole('button', { name: '0' }).click();
  await page.getByRole('button', { name: '=' }).click();
  await expect(page.getByRole('heading', { name: 'Right now' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Helplines' }).getByRole('link', { name: '991 Police' })).toBeVisible();
  await expect(page.getByText("Note: Calls appear in your phone's call history.")).toBeVisible();
  await page.getByRole('button', { name: 'Exit' }).click();
  await expect(page.getByText('Calc Plus')).toBeVisible();
});
