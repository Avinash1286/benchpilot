import { expect, test } from '@playwright/test';

test('keeps every workspace region reachable on mobile', async ({ page }) => {
  await page.goto('/demo');

  await page.getByRole('button', { name: 'Evidence' }).click();
  await expect(page.getByRole('heading', { name: 'Evidence' })).toBeVisible();

  await page.getByRole('button', { name: 'Reasoning' }).click();
  await expect(page.getByRole('heading', { name: 'Reasoning' })).toBeVisible();

  await page.getByRole('button', { name: 'History' }).click();
  await expect(page.getByRole('heading', { name: 'History' })).toBeVisible();

  await page.getByRole('button', { name: 'Canvas' }).click();
  await expect(page.locator('summary:visible').filter({ hasText: 'Accessible component list' })).toBeVisible();
});
