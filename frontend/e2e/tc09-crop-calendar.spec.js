import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-09: Crop Calendar and Task Actions', () => {
  test('supports observation, reschedule, skip, complete, filters, progress counts, and deep links', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc09');
    try {
      const { field } = await seedIsolatedFarmAndField(request, user.token, { withSoil: true, prefix: 'TC09' });

      // Generate schedule via API for isolated user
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
      await page.goto('/crop-calendar');

      // Verify LifecycleProgressCard
      await expect(page.getByText('Task Completion Progress')).toBeVisible({ timeout: 10000 });
      await expect(page.getByText('Growth Stages:')).toBeVisible();

      // 1. Observation validation & save on task 1
      await page.locator('.agri-cal-event-card').getByRole('button', { name: /Manage Task/i }).nth(0).click();
      const dialog = page.locator('[role="dialog"]');
      await dialog.getByRole('button', { name: /^Observation$/i }).click();
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.getByText(/Please enter an observation before saving/i)).toBeVisible();

      await dialog.locator('#task-obs-text').fill('E2E seedling check');
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.getByText(/Observation saved/i)).toBeVisible({ timeout: 10000 });
      await dialog.locator('.agri-modal-close-btn').click();

      // 2. Reschedule task 2 -> Postponed
      await page.locator('.agri-cal-event-card').getByRole('button', { name: /Manage Task/i }).nth(1).click();
      await dialog.getByRole('button', { name: /Reschedule/i }).click();
      await dialog.locator('#task-resched-date').fill('2026-12-25');
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.getByText(/Task rescheduled and marked as postponed/i)).toBeVisible({ timeout: 10000 });
      await dialog.locator('.agri-modal-close-btn').click();

      // 3. Skip task 3 -> Skipped
      await page.locator('.agri-cal-event-card').getByRole('button', { name: /Manage Task/i }).nth(2).click();
      await dialog.getByRole('button', { name: /Skip/i }).click();
      await dialog.locator('#task-skip-reason').fill('No pest threshold reached');
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.getByText(/Task marked as skipped/i)).toBeVisible({ timeout: 10000 });
      await dialog.locator('.agri-modal-close-btn').click();

      // 4. Complete task 1 -> Completed + linked Activity button
      await page.locator('.agri-cal-event-card').getByRole('button', { name: /Manage Task/i }).nth(0).click();
      await dialog.locator('button[type="submit"]').click();
      await expect(dialog.getByText(/Task marked as completed/i)).toBeVisible({ timeout: 10000 });
      await expect(dialog.getByRole('button', { name: /^Activity$/i })).toBeVisible();
      await dialog.locator('.agri-modal-close-btn').click();

      // 5. Verify status filters
      const statusFilter = page.locator('#cal-status-filter');
      await statusFilter.selectOption('Postponed');
      expect(await page.locator('.agri-cal-event-card').count()).toBeGreaterThanOrEqual(1);
      await statusFilter.selectOption('Skipped');
      expect(await page.locator('.agri-cal-event-card').count()).toBeGreaterThanOrEqual(1);
      await statusFilter.selectOption('Completed');
      expect(await page.locator('.agri-cal-event-card').count()).toBeGreaterThanOrEqual(1);

      // 6. Verify missing deep-link taskId handling
      await page.goto('/crop-calendar?taskId=999999');
      await expect(page.getByText(/could not be found or is no longer accessible/i)).toBeVisible({ timeout: 10000 });
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
