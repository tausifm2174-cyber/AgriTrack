import { test, expect } from '@playwright/test';
import { registerIsolatedUserViaApi, loginViaUi, attachConsoleAudit } from './fixtures/testAuth';

test.describe('TC-03: Dashboard', () => {
  test('loads dashboard sections, upcoming crop tasks card, and produces no console errors', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc03');
    const { consoleErrors, pageErrors } = attachConsoleAudit(page);

    await loginViaUi(page, user.email, user.password);

    await expect(page.getByText('Total Farms')).toBeVisible();
    await expect(page.getByText('Active Crops').first()).toBeVisible();
    await expect(page.getByText(/Profit After Expenses|Net Profit/i).first()).toBeVisible();
    await expect(page.getByText('Upcoming Crop Lifecycle Tasks')).toBeVisible();
    await expect(page.getByText('Quick Actions').first()).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
