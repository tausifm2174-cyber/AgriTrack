import { test, expect } from '@playwright/test';
import {
  registerIsolatedUserViaApi,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-04: Farm Management', () => {
  test('creates, edits, and deletes an isolated test farm', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc04');
    const farmName = `E2E Farm ${Date.now()}`;
    const updatedFarmName = `${farmName} Updated`;

    try {
      await loginViaUi(page, user.email, user.password);
      await page.goto('/farms');

      // 1. Create farm
      await page.getByRole('button', { name: /Add New Farm|Add Farm/i }).first().click();
      await page.locator('#farm-name').fill(farmName);
      await page.locator('#farm-location').fill('Bengaluru Rural, Karnataka');
      await page.locator('#farm-area').fill('10');
      await page.locator('[role="dialog"] button[type="submit"]').click();

      await expect(page.getByText(farmName)).toBeVisible({ timeout: 10000 });
      await expect(page.locator('[role="dialog"]')).toHaveCount(0);

      // 2. Open details and edit farm
      await page.getByRole('button', { name: /View Details/i }).first().click();
      await page.locator('[role="dialog"]').getByRole('button', { name: /Edit/i }).click();
      await page.locator('#farm-name').fill(updatedFarmName);
      await page.locator('#farm-area').fill('12.5');
      await page.locator('[role="dialog"] button[type="submit"]').click();

      await expect(page.getByText(updatedFarmName)).toBeVisible({ timeout: 10000 });
      await expect(page.locator('[role="dialog"]')).toHaveCount(0);

      // 3. Delete farm via UI
      await page.getByRole('button', { name: /View Details/i }).first().click();
      await page.locator('[role="dialog"]').getByRole('button', { name: /Delete/i }).click();
      await page.locator('[role="dialog"]').getByRole('button', { name: /Yes, Delete|Delete|Confirm/i }).first().click();

      await expect(page.getByText(updatedFarmName)).toHaveCount(0, { timeout: 10000 });
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
