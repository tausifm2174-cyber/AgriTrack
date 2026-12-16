import { test, expect } from '@playwright/test';
import {
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-08: Generate Crop Lifecycle Calendar', () => {
  test('validates planting date, explains DAS/DAT, and generates schedule for isolated user', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc08');
    let generateCallsOnEmpty = 0;

    try {
      await seedIsolatedFarmAndField(request, user.token, { withSoil: true, prefix: 'TC08' });
      await loginViaUi(page, user.email, user.password);
      await page.goto('/recommendations');

      const groundnutCard = page.locator('article').filter({ hasText: 'Groundnut' }).first();
      await expect(groundnutCard).toBeVisible({ timeout: 15000 });

      // 1. Verify DAS explanation on Groundnut
      await groundnutCard.getByRole('button', { name: /Select Crop & Generate Calendar/i }).click();
      const dialog = page.locator('[role="dialog"]');
      await expect(dialog.getByText(/DAS/i).first()).toBeVisible();
      await dialog.locator('.agri-modal-close-btn').click();

      // 2. Open Tomato modal -> verify DAT, variety selector, and empty-date validation
      const tomatoCard = page.locator('article').filter({ hasText: 'Tomato' }).first();
      await tomatoCard.getByRole('button', { name: /Select Crop & Generate Calendar/i }).click();
      await expect(dialog.getByText(/DAT/i).first()).toBeVisible();
      await expect(dialog.locator('#gen-variety')).toBeVisible();

      page.on('request', (req) => {
        if (req.url().includes('/crop-schedules/generate') && req.method() === 'POST') {
          generateCallsOnEmpty += 1;
        }
      });

      const dateInput = dialog.locator('input[type="date"]');
      await dateInput.fill('');
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.getByText(/Please select a sowing or transplanting date/i)).toBeVisible();
      expect(generateCallsOnEmpty).toBe(0);

      // 3. Submit valid date -> generate schedule and open Crop Calendar
      const todayIso = new Date().toISOString().slice(0, 10);
      await dateInput.fill(todayIso);
      await dialog.locator('button[type="submit"]').click();

      await expect(dialog.getByText(/Crop Lifecycle Calendar Generated!/i)).toBeVisible({ timeout: 15000 });
      await dialog.getByRole('button', { name: /Open Crop Calendar/i }).click();

      await page.waitForURL(/\/crop-calendar/);
      await expect(page.getByText('Raise Tomato Nursery Seedlings').first()).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(/Pre-planting|DAT \+/).first()).toBeVisible();
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
