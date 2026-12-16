import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-05: Field Management', () => {
  test('validates required fields and creates a field linked to isolated farm', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc05');
    const farmName = `E2E Field Farm ${Date.now()}`;
    const fieldName = `E2E North Plot ${Date.now()}`;

    try {
      // Create isolated parent farm via API
      const farmRes = await request.post(`${API_BASE}/farms`, {
        headers: { Authorization: `Bearer ${user.token}` },
        data: {
          farmName,
          location: 'Tumakuru, Karnataka',
          totalArea: 8,
          areaUnit: 'Acres',
          status: 'Active',
        },
      });
      expect(farmRes.ok()).toBeTruthy();

      await loginViaUi(page, user.email, user.password);
      await page.goto('/fields');

      // 1. Open Add Field modal and check HTML5/custom required validation on empty submit
      await page.getByRole('button', { name: /Add Field/i }).click();
      const dialog = page.locator('[role="dialog"]');
      await expect(dialog).toBeVisible();

      await dialog.locator('button[type="submit"]').click();
      // Modal must remain open when required fields are empty
      await expect(dialog).toBeVisible();

      // 2. Fill valid field data linked to isolated farm
      await dialog.locator('input[name="name"]').fill(fieldName);
      await dialog.locator('input[name="areaAcres"]').fill('4.5');
      await dialog.locator('button[type="submit"]').click();

      await expect(page.getByRole('article').getByText(fieldName)).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole('article').getByText(farmName)).toBeVisible();
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
