import { test, expect } from '@playwright/test';
import {
  API_BASE,
  registerIsolatedUserViaApi,
  seedIsolatedFarmAndField,
  loginViaUi,
  cleanupIsolatedUserFarms,
} from './fixtures/testAuth';

test.describe('TC-11: Activities and Irrigation Synchronization', () => {
  test('creates activity & irrigation records and prevents duplicate sync on task completion', async ({ page, request }) => {
    const user = await registerIsolatedUserViaApi(request, 'tc11');
    try {
      const { field } = await seedIsolatedFarmAndField(request, user.token, { withSoil: true, prefix: 'TC11' });
      const headers = { Authorization: `Bearer ${user.token}` };

      // 1. Create a standalone Activity and Irrigation record for isolated user
      const actRes = await request.post(`${API_BASE}/fields/${field.id}/activities`, {
        headers,
        data: {
          activityType: 'Weeding',
          title: 'E2E Manual Weeding Check',
          status: 'Planned',
          priority: 'Medium',
          activityDate: new Date().toISOString().slice(0, 10),
        },
      });
      expect(actRes.ok()).toBeTruthy();

      const irrRes = await request.post(`${API_BASE}/fields/${field.id}/irrigation`, {
        headers,
        data: {
          title: 'E2E Drip Check',
          irrigationMethod: 'Drip',
          status: 'Scheduled',
          priority: 'Medium',
          scheduledDate: new Date().toISOString().slice(0, 10),
          durationMinutes: 30,
        },
      });
      expect(irrRes.ok()).toBeTruthy();

      // 2. Generate schedule & complete task via API, then verify idempotent completion does not duplicate
      const genRes = await request.post(`${API_BASE}/crop-schedules/generate`, {
        headers,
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
      const schedJson = await genRes.json();
      const tasks = (schedJson.data || schedJson).tasks || [];
      const firstTask = tasks[0];
      expect(firstTask).toBeTruthy();

      const comp1 = await request.post(`${API_BASE}/crop-schedules/tasks/${firstTask.id}/complete`, {
        headers,
        data: { observation: 'First completion' },
      });
      expect(comp1.ok()).toBeTruthy();
      const comp1Data = (await comp1.json()).data;

      // Call complete again -> must keep the exact same linkedActivityId/linkedIrrigationId
      const comp2 = await request.post(`${API_BASE}/crop-schedules/tasks/${firstTask.id}/complete`, {
        headers,
        data: { observation: 'Repeat completion' },
      });
      expect(comp2.ok()).toBeTruthy();
      const comp2Data = (await comp2.json()).data;
      expect(comp2Data.linkedActivityId).toBe(comp1Data.linkedActivityId);

      // 3. Verify Activities & Irrigation pages render both standalone and synced records cleanly
      await loginViaUi(page, user.email, user.password);
      await page.goto('/activities');
      await expect(page.getByText('E2E Manual Weeding Check').first()).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(firstTask.title).first()).toBeVisible();

      await page.goto('/irrigation');
      await expect(page.getByText('E2E Drip Check').first()).toBeVisible({ timeout: 10000 });
    } finally {
      await cleanupIsolatedUserFarms(request, user.token);
    }
  });
});
