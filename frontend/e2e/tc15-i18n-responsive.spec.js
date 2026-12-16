import { test, expect } from '@playwright/test';
import {
  registerIsolatedUserViaApi,
  loginViaUi,
  cleanupIsolatedUserFarms,
  attachConsoleAudit,
} from './fixtures/testAuth.js';

const EXPECTED_LANGUAGE_COUNT = 12;

test.describe('TC-15: Localization and Responsive Design', () => {
  test('switches all 12 languages without reload, without mojibake or raw keys', async ({ page, request }) => {
    const { consoleErrors, pageErrors } = attachConsoleAudit(page);
    const user = await registerIsolatedUserViaApi(request, 'tc15i18n');

    try {
      await loginViaUi(page, user.email, user.password);

      // Set a window marker to prove no full-page reload occurs when switching languages
      await page.evaluate(() => {
        window.__e2eNoReloadMarker = 'alive';
      });

      const langBtn = page.locator('.agri-language-selector-btn');
      await expect(langBtn).toBeVisible();
      await langBtn.click();

      const options = page.locator('button[role="option"]');
      const count = await options.count();
      expect(count).toBe(EXPECTED_LANGUAGE_COUNT);

      // Close dropdown first
      await langBtn.click();

      for (let i = 0; i < count; i++) {
        await langBtn.click();
        const option = page.locator('button[role="option"]').nth(i);
        const label = (await option.innerText()).trim();
        await option.click();

        // Allow React state update
        await page.waitForTimeout(200);

        const marker = await page.evaluate(() => window.__e2eNoReloadMarker);
        expect(marker, `Language switch (${label}) caused a page reload`).toBe('alive');

        const bodyText = await page.locator('body').innerText();
        expect(bodyText.length, `Empty body in locale ${label}`).toBeGreaterThan(50);

        // Check for mojibake / replacement chars
        expect(bodyText, `Mojibake detected in locale ${label}`).not.toMatch(/[àâðï][²³°±¹º¼½¾]/);
        expect(bodyText, `Replacement character detected in locale ${label}`).not.toContain('\uFFFD');

        // Check for raw i18n keys
        expect(bodyText, `Raw translation key detected in locale ${label}`).not.toMatch(
          /\b(?:nav|dashboard|common|crops|soil|marketPrices|profitLoss|harvests|sales|expenses)\.[a-zA-Z0-9_]+\b/
        );
      }

      // Reset back to English (first option)
      await langBtn.click();
      await page.locator('button[role="option"]').first().click();

      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });

  test('renders cleanly at desktop (1440x900) and mobile (375x812) without horizontal overflow', async ({ page, request }) => {
    const { consoleErrors, pageErrors } = attachConsoleAudit(page);
    const user = await registerIsolatedUserViaApi(request, 'tc15resp');

    try {
      await loginViaUi(page, user.email, user.password);

      const desktopRoutes = ['/dashboard', '/farms', '/recommendations', '/crop-calendar', '/market-prices'];
      const mobileRoutes = ['/dashboard', '/farms', '/recommendations', '/crop-calendar'];
      const viewports = [
        { name: 'desktop', width: 1440, height: 900, routes: desktopRoutes },
        { name: 'mobile', width: 375, height: 812, routes: mobileRoutes },
      ];

      for (const vp of viewports) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        for (const routePath of vp.routes) {
          await page.goto(routePath);
          await page.waitForTimeout(400);

          const overflow = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          expect(
            overflow.scrollWidth,
            `Horizontal overflow on ${routePath} at ${vp.name} (${vp.width}x${vp.height})`
          ).toBeLessThanOrEqual(overflow.innerWidth + 2);

          const mainBox = await page.locator('main').boundingBox();
          expect(mainBox).not.toBeNull();
          expect(mainBox.width).toBeGreaterThan(200);
        }
      }

      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
