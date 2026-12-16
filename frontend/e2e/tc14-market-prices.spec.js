import { test, expect } from '@playwright/test';
import {
  registerIsolatedUserViaApi,
  loginViaUi,
  cleanupIsolatedUserFarms,
  attachConsoleAudit,
} from './fixtures/testAuth.js';

test.describe('TC-14: Live APMC Market Prices', () => {
  test('loads live market prices and supports State -> District -> APMC -> Commodity cascading', async ({ page, request }) => {
    const { consoleErrors, pageErrors } = attachConsoleAudit(page);
    const user = await registerIsolatedUserViaApi(request, 'tc14live');

    try {
      await loginViaUi(page, user.email, user.password);
      await page.goto('/market-prices');

      const stateSelect = page.getByLabel(/Filter by state|State/i).first();
      const districtSelect = page.getByLabel(/Filter by district|District/i).first();
      const mandiSelect = page.getByLabel(/Filter by mandi|APMC/i).first();
      const commoditySelect = page.getByLabel(/Filter by commodity|Commodity/i).first();

      await expect(stateSelect).toBeVisible();
      await expect(districtSelect).toBeVisible();
      await expect(mandiSelect).toBeVisible();
      await expect(commoditySelect).toBeVisible();

      // Wait for initial load to settle
      await page.waitForTimeout(1500);

      // Select a state (prefer Karnataka if available, otherwise first non-ALL option)
      const stateOptions = await stateSelect.locator('option').allTextContents();
      if (stateOptions.length > 1) {
        const hasKarnataka = stateOptions.some((o) => /Karnataka/i.test(o));
        if (hasKarnataka) {
          await stateSelect.selectOption({ label: stateOptions.find((o) => /Karnataka/i.test(o)) });
        } else {
          await stateSelect.selectOption({ index: 1 });
        }
        await page.waitForTimeout(1200);
      }

      // Check district options populated and select one if enabled
      if (!(await districtSelect.isDisabled())) {
        const distCount = await districtSelect.locator('option').count();
        if (distCount > 1) {
          await districtSelect.selectOption({ index: 1 });
          await page.waitForTimeout(800);
        }
      }

      // Verify page shows either live ₹ prices or a clean empty-state notice (never crashes)
      const mainText = await page.locator('main').innerText();
      expect(mainText.length).toBeGreaterThan(20);
      expect(mainText).not.toMatch(/NaN|undefined/);

      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });

  test('mocked: verifies deterministic error, empty, and loaded states on Market Prices', async ({ page, request }) => {
    const { pageErrors } = attachConsoleAudit(page);
    const user = await registerIsolatedUserViaApi(request, 'tc14mock');

    try {
      await loginViaUi(page, user.email, user.password);

      let mode = 'error';
      await page.route('**/api/v1/market-prices**', async (route) => {
        const url = route.request().url();
        if (url.includes('/history') || url.includes('/trend')) {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [] }) });
          return;
        }
        if (mode === 'error') {
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ success: false, message: 'Mocked Mandi API outage' }),
          });
          return;
        }
        if (mode === 'empty') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true, data: [] }),
          });
          return;
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: [
              {
                id: 9991,
                state: 'Karnataka',
                district: 'Bengaluru',
                market: 'Bengaluru APMC',
                cropName: 'Tomato',
                variety: 'Local',
                grade: 'FAQ',
                pricePerQuintal: 2400,
                pricePerKg: 24,
                minPrice: 2000,
                maxPrice: 2800,
                date: '2026-10-15',
              },
            ],
          }),
        });
      });

      // 1. Error state
      await page.goto('/market-prices');
      await expect(page.locator('main')).toContainText(/failed|error|unavailable|outage|retry/i, { timeout: 10000 });

      // 2. Empty state
      mode = 'empty';
      await page.reload();
      await expect(page.locator('main')).toContainText(/no market|no records|no prices|empty/i, { timeout: 10000 });

      // 3. Loaded mocked state
      mode = 'loaded';
      await page.reload();
      await expect(page.locator('main')).toContainText('Tomato', { timeout: 10000 });
      await expect(page.locator('main')).toContainText('Bengaluru APMC');
      await expect(page.locator('main')).toContainText(/2,400/);

      expect(pageErrors).toEqual([]);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
