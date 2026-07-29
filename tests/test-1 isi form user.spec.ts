import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'Mulai Sekarang arrow_forward' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'Nama Lengkap' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'Nama Lengkap' }).dblclick();
  await page.getByRole('textbox', { name: 'Nama Lengkap' }).fill('jordan');
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'NIK' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('textbox', { name: 'NIK' }).dblclick();
  await page.getByRole('textbox', { name: 'NIK' }).fill('672163213');
  await page.waitForTimeout(1000);
  await page.getByLabel('Group / Instansi').selectOption('gpot');
  await page.locator('select[name="jenisLayanan_1"]').selectOption('wifi');
  await page.getByRole('textbox', { name: 'Deskripsi detail layanan...' }).dblclick();
  await page.getByRole('textbox', { name: 'Deskripsi detail layanan...' }).fill('butuh wifi');
  await page.getByRole('button', { name: 'add_circle Tambah Layanan' }).click();
  await page.waitForTimeout(1000);
  await page.locator('select[name^="jenisLayanan_"]').last().selectOption('sap');
  await page.locator('input[name^="detailLayanan_"]').last().click();
  await page.locator('input[name^="detailLayanan_"]').last().fill('butuh akun sap');
  await page.waitForTimeout(2000);

  await page.getByRole('button', { name: 'Kirim Pengajuan send' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'content_copy Salin Kode' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Selesai' }).click();
});
