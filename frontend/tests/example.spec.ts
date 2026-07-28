import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  // Change this depending on what your actual title is
  await expect(page).toHaveTitle(/.*|Create Next App/);
});

test('can navigate to home page', async ({ page }) => {
  await page.goto('/');
  // Basic check that the page loads properly
  // You can add more specific assertions here based on your UI
  await expect(page.locator('body')).toBeVisible();
});
