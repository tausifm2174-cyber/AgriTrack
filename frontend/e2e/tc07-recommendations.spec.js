import { test, expect } from '@playwright/test';
import {
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-07: Smart Crop Recommendations', () => {
  test('evaluates Tomato, Ragi, Groundnut with measured/missing soil factors, baseline disclaimer, and sources', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc07a');
    try {
      await seedIsolatedFarmAndField(request, user.token, { withSoil: true, prefix: 'TC07' });
      await loginViaUi(page, user.email, user.password);
      await page.goto('/recommendations');

      const tomatoCard = page.locator('article').filter({ hasText: 'Tomato' }).first();
      const groundnutCard = page.locator('article').filter({ hasText: 'Groundnut' }).first();
      const ragiCard = page.locator('article').filter({ hasText: 'Ragi' }).first();

      await expect(tomatoCard).toBeVisible({ timeout: 15000 });
      await expect(groundnutCard).toBeVisible();
      await expect(ragiCard).toBeVisible();

      // Verify scores are displayed
      await expect(tomatoCard.getByText(/%/)).toBeVisible();

      // Expand Tomato card to inspect measured vs missing soil factors, baseline NPK disclaimer, and sources
      await tomatoCard.getByRole('button', { name: /Why this recommendation/i }).click();
      await expect(tomatoCard.getByText('Evaluated Soil & Field Factors')).toBeVisible();
      await expect(tomatoCard.getByText('Missing (Not Measured)').first()).toBeVisible();
      await expect(tomatoCard.getByText(/not soil-test-adjusted prescriptions/i)).toBeVisible();
      await expect(tomatoCard.getByText('VERIFIED').first()).toBeVisible();
      await expect(tomatoCard.locator('a[target="_blank"]').first()).toBeVisible();
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });

  test('highlights missing soil information when field has no soil test record', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc07b');
    try {
      await seedIsolatedFarmAndField(request, user.token, { withSoil: false, prefix: 'TC07NoSoil' });
      await loginViaUi(page, user.email, user.password);
      await page.goto('/recommendations');

      const tomatoCard = page.locator('article').filter({ hasText: 'Tomato' }).first();
      await expect(tomatoCard).toBeVisible({ timeout: 15000 });
      await expect(tomatoCard.getByText(/Soil test recommended/i)).toBeVisible();
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
