import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  // Recording...
  await page.goto('http://localhost:3000/login');
  await page.getByRole('textbox', { name: 'Masukkan NIK atau Username' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: 'Masukkan NIK atau Username' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: 'Masukkan NIK atau Username' }).fill('sekretaris');
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: '••••••••' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: '••••••••' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: '••••••••' }).fill('admin');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'MASUK KE DASHBOARD login' }).click();
  await page.locator('data-testid=queue-item').first().click();
  await page.getByRole('textbox', { name: 'Tuliskan pesan atau catatan' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: 'Tuliskan pesan atau catatan' }).fill('sudah di review silahkan diperiksa');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Setujui Permintaan' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Tutup' }).click();
  await page.waitForTimeout(500);
  });
