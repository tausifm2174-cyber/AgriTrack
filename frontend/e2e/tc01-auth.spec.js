import { test, expect } from '@playwright/test';
import { buildIsolatedUser } from './fixtures/testAuth';

test.describe('TC-01: User Registration and Login', () => {
  test('validates registration, rejects invalid login, and logs in with isolated user', async ({ page }) => {
    const testUser = buildIsolatedUser('tc01');

    // 1. Registration validation (required attributes + short password validation)
    await page.goto('/register');
    const nameInput = page.locator('#reg-name');
    const emailInput = page.locator('input[type="email"], input[name="email"]');
    const passInput = page.locator('input[type="password"], input[name="password"]');

    expect(await nameInput.evaluate((el) => el.checkValidity())).toBe(false);
    expect(await emailInput.evaluate((el) => el.checkValidity())).toBe(false);

    await nameInput.fill(testUser.fullName);
    await emailInput.fill(testUser.email);
    await passInput.fill('short');
    expect(await passInput.evaluate((el) => el.checkValidity())).toBe(false);

    // 2. Valid registration -> redirects to /login
    await page.locator('input[type="password"], input[name="password"]').fill(testUser.password);
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('text=/Account created successfully/i')).toBeVisible();
    await page.waitForURL(/\/login/, { timeout: 10000 });

    // 3. Invalid login credentials -> error message displayed
    await page.locator('input[type="email"], input[name="email"]').fill(testUser.email);
    await page.locator('input[type="password"], input[name="password"]').fill('WrongPassword999!');
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('text=/invalid|credentials|unauthorized/i').first()).toBeVisible();

    // 4. Valid login -> navigates to /dashboard and stores JWT
    await page.locator('input[type="password"], input[name="password"]').fill(testUser.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/);

    const storedToken = await page.evaluate(() => localStorage.getItem('agritrack_jwt_token'));
    expect(storedToken).toBeTruthy();
    expect(storedToken.split('.').length).toBe(3);
  });
});
