import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
  attachConsoleAudit,
} from './fixtures/testAuth.js';

test.describe('TC-13: Expenses and Profit/Loss', () => {
  test('validates empty state, creates expenses, and verifies revenue, expenses, and net profit calculations', async ({ page, request }) => {
    const { consoleErrors, pageErrors } = attachConsoleAudit(page);
    const user = await registerIsolatedUserViaApi(request, 'tc13');

    try {
      const { farm, field } = await seedIsolatedFarmAndField(request, user.token, {
        withSoil: false,
        prefix: 'TC13',
      });

      await loginViaUi(page, user.email, user.password);

      // 1. Visit Expenses and verify empty state
      await page.goto('/expenses');
      await expect(page.locator('main')).toContainText(/₹0|no expenses|empty/i);

      // 2. Open Add Expense modal and test validation
      await page.getByRole('button', { name: /add expense|record expense/i }).first().click();
      const dialog = page.locator('[role="dialog"]');
      await expect(dialog).toBeVisible();

      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.locator('.text-danger').first()).toBeVisible();
      await expect(dialog).toBeVisible();

      // Create Expense 1: Seeds ₹3,000
      await dialog.getByLabel(/Cost Category|Expense Category/i).selectOption('Seeds');
      await dialog.getByLabel(/Amount/i).fill('3000');
      await dialog.getByLabel(/Voucher Description|Expense Description/i).fill('Tomato hybrid seeds E2E');
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog).toBeHidden({ timeout: 10000 });

      // Create Expense 2: Fertilizer ₹2,000
      await page.getByRole('button', { name: /add expense|record expense/i }).first().click();
      await expect(dialog).toBeVisible();
      await dialog.getByLabel(/Cost Category|Expense Category/i).selectOption('Fertilizer');
      await dialog.getByLabel(/Amount/i).fill('2000');
      await dialog.getByLabel(/Voucher Description|Expense Description/i).fill('NPK basal dose E2E');
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog).toBeHidden({ timeout: 10000 });

      // Verify categories, descriptions, and total ₹5,000
      await expect(page.locator('main')).toContainText('Tomato hybrid seeds E2E');
      await expect(page.locator('main')).toContainText('NPK basal dose E2E');
      await expect(page.locator('main')).toContainText(/5,000|5000/);

      // 3. Seed CropCycle -> Harvest -> Completed Sale (200 kg * ₹40 = ₹8,000) via API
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
      const cycle = (await cycleRes.json()).data || (await cycleRes.json());

      const harvestRes = await request.post(`${API_BASE}/crop-cycles/${cycle.id}/harvests`, {
        headers,
        data: {
          harvestDate: '2026-09-15',
          expectedYieldKg: 2500,
          harvestedQuantityKg: 500,
          qualityGrade: 'A',
          status: 'HARVESTED',
        },
      });
      expect(harvestRes.ok()).toBeTruthy();
      const harvest = (await harvestRes.json()).data || (await harvestRes.json());

      const saleRes = await request.post(`${API_BASE}/harvests/${harvest.id}/sales`, {
        headers,
        data: {
          buyerName: 'TC13 Produce Co',
          saleDate: '2026-09-16',
          quantityKg: 200,
          pricePerKg: 40,
          status: 'COMPLETED',
          paymentStatus: 'PAID',
          paidAmount: 8000,
          paymentMethod: 'UPI',
        },
      });
      expect(saleRes.ok()).toBeTruthy();

      // 4. Verify Profit & Loss page calculations (Revenue ₹8,000 - Expenses ₹5,000 = Net Profit +₹3,000)
      await page.goto('/profit-loss');
      await expect(page.locator('main')).toContainText(/8,000/);
      await expect(page.locator('main')).toContainText(/5,000/);
      await expect(page.locator('main')).toContainText(/\+?₹?3,000/);

      // Verify farm id was used cleanly
      expect(farm.id).toBeTruthy();
      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
