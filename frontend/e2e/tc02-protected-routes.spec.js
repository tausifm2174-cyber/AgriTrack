import { test, expect } from '@playwright/test';

test.describe('TC-02: Protected Routes and Session Expiry', () => {
  test('redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/farms');
    await page.waitForURL(/\/login/);
    await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible();
  });

  test('clears invalid/corrupted JWT after HTTP 401 and redirects to /login', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('agritrack_jwt_token', 'corrupted.invalid.jwt');
    });

    await page.goto('/farms');
    await page.waitForURL(/\/login/, { timeout: 10000 });

    const tokenAfter401 = await page.evaluate(() => localStorage.getItem('agritrack_jwt_token'));
    expect(tokenAfter401).toBeNull();
  });
});
