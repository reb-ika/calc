import { expect, test } from '@playwright/test';

test('web entry loads with neutral Calc Plus title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Calc Plus');
  await expect(page.getByText('Calc Plus')).toBeVisible();
});
