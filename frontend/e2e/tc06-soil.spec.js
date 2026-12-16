import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-06: Soil Management', () => {
  test('validates pH/NPK inputs and creates a soil record linked to isolated field', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc06');
    const farmName = `E2E Soil Farm ${Date.now()}`;
    const fieldName = `E2E Soil Plot ${Date.now()}`;

    try {
      const farmRes = await request.post(`${API_BASE}/farms`, {
        headers: { Authorization: `Bearer ${user.token}` },
        data: { farmName, location: 'Mysuru, Karnataka', totalArea: 6, areaUnit: 'Acres', status: 'Active' },
      });
      expect(farmRes.ok()).toBeTruthy();
      const farmJson = await farmRes.json();
      const farmId = farmJson.id || farmJson.data?.id;

      const fieldRes = await request.post(`${API_BASE}/farms/${farmId}/fields`, {
        headers: { Authorization: `Bearer ${user.token}` },
        data: { fieldName, area: 3, areaUnit: 'Acres', soilType: 'Loamy', irrigationType: 'Drip', status: 'Active' },
      });
      expect(fieldRes.ok()).toBeTruthy();

      await loginViaUi(page, user.email, user.password);
      await page.goto('/soil');

      // Open Add Soil Record modal
      await page.getByRole('button', { name: /Add Soil Record/i }).first().click();
      const dialog = page.locator('[role="dialog"]');
      await expect(dialog).toBeVisible();

      // Expand Advanced Soil Test Details
      await dialog.getByRole('button', { name: /Advanced Soil Test Details/i }).click();

      // Verify pH range constraint (0.00 - 14.00) rejects out-of-range pH=15
      const phInput = dialog.locator('#soil-ph');
      await phInput.fill('15');
      const isPhValid = await phInput.evaluate((el) => el.checkValidity());
      expect(isPhValid).toBe(false);

      // Verify NPK non-negative constraint (min="0") rejects negative N=-10
      const nInput = dialog.locator('#soil-n');
      await nInput.fill('-10');
      const isNValid = await nInput.evaluate((el) => el.checkValidity());
      expect(isNValid).toBe(false);

      // Fill valid pH & NPK values and submit
      await phInput.fill('6.5');
      await nInput.fill('180');
      await dialog.locator('#soil-p').fill('45');
      await dialog.locator('#soil-k').fill('210');
      await dialog.locator('#soil-notes').fill('E2E verified soil sample');
      await dialog.locator('button[type="submit"]').click();

      // Verify saved soil record appears on /soil
      await expect(page.getByRole('article').getByText(fieldName)).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole('article').getByText('Loamy').first()).toBeVisible();
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
