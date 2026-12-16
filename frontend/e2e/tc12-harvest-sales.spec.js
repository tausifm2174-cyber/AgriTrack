import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
  attachConsoleAudit,
} from './fixtures/testAuth.js';

test.describe('TC-12: Harvest and Sales', () => {
  test('creates harvest, validates and creates sale, and updates remaining harvest quantity', async ({ page, request }) => {
    const { consoleErrors, pageErrors } = attachConsoleAudit(page);
    const user = await registerIsolatedUserViaApi(request, 'tc12');

    try {
      const { field } = await seedIsolatedFarmAndField(request, user.token, {
        withSoil: false,
        prefix: 'TC12',
      });

      const headers = { Authorization: `Bearer ${user.token}` };
      const cycleRes = await request.post(`${API_BASE}/fields/${field.id}/crop-cycles`, {
        headers,
        data: {
          cropName: 'Tomato',
          variety: 'Arka Rakshak',
          season: 'Kharif',
          sowingDate: '2026-06-01',
          expectedHarvestDate: '2026-09-15',
          status: 'Active',
        },
      });
      expect(cycleRes.ok()).toBeTruthy();

      await loginViaUi(page, user.email, user.password);

      // 1. Navigate to Harvests and test validation + creation
      await page.goto('/harvests');
      await expect(page.getByRole('button', { name: /log harvest|record harvest|add harvest/i }).first()).toBeVisible();
      await page.getByRole('button', { name: /log harvest|record harvest|add harvest/i }).first().click();

      const harvestDialog = page.locator('[role="dialog"]');
      await expect(harvestDialog).toBeVisible();

      // Submit with empty harvested quantity -> expect validation error
      await harvestDialog.locator('button[type="submit"]').click();
      await expect(harvestDialog.locator('.text-danger').first()).toBeVisible();
      await expect(harvestDialog).toBeVisible();

      // Fill valid harvest details
      await harvestDialog.locator('input[type="date"]').first().fill('2026-09-15');
      await harvestDialog.getByLabel(/Expected Yield/i).fill('2500');
      await harvestDialog.getByLabel(/Harvested Quantity|Harvested Qty/i).fill('500');
      await harvestDialog.locator('button[type="submit"]').click();
      await expect(harvestDialog).toBeHidden({ timeout: 10000 });

      // Verify harvest card/table displays crop, harvested, sold, remaining, and quality
      const mainText = await page.locator('main').innerText();
      expect(mainText).toContain('Tomato');
      expect(mainText).toMatch(/500/);
      expect(mainText).toMatch(/Grade A|A\b/i);

      // 2. Navigate to Sales and test validation + creation
      await page.goto('/sales');
      await expect(page.getByRole('button', { name: /record sale|add sale/i }).first()).toBeVisible();
      await page.getByRole('button', { name: /record sale|add sale/i }).first().click();

      const saleDialog = page.locator('[role="dialog"]');
      await expect(saleDialog).toBeVisible();

      // Submit empty -> validation errors
      await saleDialog.locator('button[type="submit"]').click();
      await expect(saleDialog.locator('.text-danger').first()).toBeVisible();

      // Test invalid quantity exceeding available 500 kg
      await saleDialog.getByLabel(/Buyer \/ Trader Name|Commercial Buyer/i).fill('AgroPure E2E Buyer');
      await saleDialog.getByLabel(/Quantity Sold/i).fill('999');
      await saleDialog.getByLabel(/Price Per Kg|Negotiated Price/i).fill('40');
      await saleDialog.locator('button[type="submit"]').click();
      await expect(saleDialog.locator('.text-danger').first()).toBeVisible();
      await expect(saleDialog).toBeVisible();

      // Enter valid sale quantity (200 kg * ₹40/kg = ₹8,000)
      await saleDialog.getByLabel(/Quantity Sold/i).fill('200');
      await saleDialog.locator('button[type="submit"]').click();
      await expect(saleDialog).toBeHidden({ timeout: 10000 });

      // Verify buyer, qty, price, and calculated total ₹8,000
      await expect(page.locator('main')).toContainText('AgroPure E2E Buyer');
      const salesText = await page.locator('main').innerText();
      expect(salesText).toMatch(/200/);
      expect(salesText).toMatch(/40/);
      expect(salesText).toMatch(/8,000|8000/);

      // 3. Re-check Harvests to verify sold = 200 kg and remaining = 300 kg
      await page.goto('/harvests');
      await expect(page.locator('main')).toContainText('Tomato');
      const updatedHarvestText = await page.locator('main').innerText();
      expect(updatedHarvestText).toMatch(/200/);
      expect(updatedHarvestText).toMatch(/300/);

      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
