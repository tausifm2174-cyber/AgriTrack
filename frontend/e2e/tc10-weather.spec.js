import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-10: Weather and Weather-Unavailable States', () => {
  test('displays advisory weather when available and shows clean unavailable state on API failure', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc10');
    try {
      const { field } = await seedIsolatedFarmAndField(request, user.token, { withSoil: true, prefix: 'TC10' });

      const genRes = await request.post(`${API_BASE}/crop-schedules/generate`, {
        headers: { Authorization: `Bearer ${user.token}` },
        data: {
          fieldId: field.id,
          cropKnowledgeId: 1,
          varietyId: 2,
          plantingDate: new Date().toISOString().slice(0, 10),
          season: 'Kharif',
          irrigationMethod: 'Drip Irrigation',
        },
      });
      expect(genRes.ok()).toBeTruthy();

      await loginViaUi(page, user.email, user.password);

      // 1. Live weather (or backend default) on /crop-calendar
      await page.goto('/crop-calendar');
      const weatherBanner = page.locator('section[aria-label="Weather-Aware Planning"]');
      await expect(weatherBanner).toBeVisible({ timeout: 10000 });
      await expect(weatherBanner.getByText('Advisory Only')).toBeVisible();
      await expect(weatherBanner.getByText(/do not automatically modify your crop schedule dates/i)).toBeVisible();

      // 2. Simulate weather service failure using Playwright route interception
      await page.route('**/farms/*/weather/current*', (route) =>
        route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'Service Unavailable' }) })
      );

      await page.reload();
      await expect(page.getByText('Task Completion Progress')).toBeVisible({ timeout: 10000 });
      await expect(weatherBanner).toBeVisible();
      await expect(weatherBanner.getByText(/weather service unavailable/i)).toBeVisible();
      await expect(weatherBanner.getByText(/\d+°C/)).toHaveCount(0);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
