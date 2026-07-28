import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await page.getByRole('textbox', { name: 'Masukkan NIK atau Username' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'Masukkan NIK atau Username' }).fill('kadiv_opsti');
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: '••••••••' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: '••••••••' }).fill('admin');
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'MASUK KE DASHBOARD login' }).click();
  await page.waitForTimeout(1000);
  await page.getByText('Review arrow_forward').first().click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'Tuliskan pesan atau catatan' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'Tuliskan pesan atau catatan' }).fill('silahkan ditindak lanjutin');
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Setujui Permintaan' }).click();
  await page.waitForTimeout(1000);
  });