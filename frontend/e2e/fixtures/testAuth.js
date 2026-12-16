/* global process */
import { expect } from '@playwright/test';

export const API_BASE = process.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export function buildIsolatedUser(prefix = 'e2e') {
  const unique = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  return {
    fullName: `AgriTrack E2E ${prefix}`,
    email: `${prefix}_${unique}@agritrack.local`,
    phone: '9876543210',
    password: process.env.E2E_TEST_PASSWORD || 'AgriE2E#2026!',
  };
}

export async function registerIsolatedUserViaApi(request, prefix = 'e2e') {
  const user = buildIsolatedUser(prefix);
  const res = await request.post(`${API_BASE}/auth/register`, {
    data: {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      password: user.password,
    },
  });
  expect(res.ok()).toBeTruthy();

  const loginRes = await request.post(`${API_BASE}/auth/login`, {
    data: { email: user.email, password: user.password },
  });
  expect(loginRes.ok()).toBeTruthy();
  const loginJson = await loginRes.json();
  const token = loginJson.accessToken || loginJson.data?.accessToken;
  expect(token).toBeTruthy();

  return { ...user, token };
}

export async function loginViaUi(page, email, password) {
  await page.goto('/login');
  await page.locator('input[type="email"], input[name="email"]').fill(email);
  await page.locator('input[type="password"], input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/dashboard/);
}

export async function seedIsolatedFarmAndField(request, token, { withSoil = true, prefix = 'E2E' } = {}) {
  const headers = { Authorization: `Bearer ${token}` };
  const stamp = Date.now();
  const farmRes = await request.post(`${API_BASE}/farms`, {
    headers,
    data: {
      farmName: `${prefix} Farm ${stamp}`,
      location: 'Bengaluru Rural, Karnataka',
      totalArea: 10,
      areaUnit: 'Acres',
      status: 'Active',
    },
  });
  expect(farmRes.ok()).toBeTruthy();
  const farmJson = await farmRes.json();
  const farm = farmJson.data || farmJson;

  const fieldRes = await request.post(`${API_BASE}/farms/${farm.id}/fields`, {
    headers,
    data: {
      fieldName: `${prefix} Plot ${stamp}`,
      area: 5,
      areaUnit: 'Acres',
      soilType: 'Red Sandy Loam',
      irrigationType: 'Drip Irrigation',
      status: 'Active',
    },
  });
  expect(fieldRes.ok()).toBeTruthy();
  const fieldJson = await fieldRes.json();
  const field = fieldJson.data || fieldJson;

  let soil = null;
  if (withSoil) {
    const soilRes = await request.post(`${API_BASE}/fields/${field.id}/soil-records`, {
      headers,
      data: {
        soilType: 'Red Sandy Loam',
        soilCondition: 'Good',
        drainage: 'Unknown',
        ph: 6.5,
        nitrogen: 160,
        phosphorus: 50,
        potassium: 195,
        recordedAt: new Date().toISOString().slice(0, 10),
      },
    });
    expect(soilRes.ok()).toBeTruthy();
    const soilJson = await soilRes.json();
    soil = soilJson.data || soilJson;
  }

  return { farm, field, soil };
}

export async function cleanupIsolatedUserFarms(request, token) {
  if (!token) return;
  const headers = { Authorization: `Bearer ${token}` };

  // Delete sales, harvests, expenses, activities & irrigations first
  for (const endpoint of ['/sales', '/harvests', '/expenses', '/activities', '/irrigation']) {
    const res = await request.get(`${API_BASE}${endpoint}`, { headers }).catch(() => null);
    if (res && res.ok()) {
      const json = await res.json();
      const items = json.data || json || [];
      if (Array.isArray(items)) {
        for (const item of items) {
          await request.delete(`${API_BASE}${endpoint}/${item.id}`, { headers }).catch(() => {});
        }
      }
    }
  }

  const farmsRes = await request.get(`${API_BASE}/farms`, { headers });
  if (!farmsRes.ok()) return;
  const farmsJson = await farmsRes.json();
  const farms = farmsJson.data || farmsJson || [];
  if (!Array.isArray(farms)) return;

  for (const farm of farms) {
    const fieldsRes = await request.get(`${API_BASE}/farms/${farm.id}/fields`, { headers });
    if (fieldsRes.ok()) {
      const fieldsJson = await fieldsRes.json();
      const fields = fieldsJson.data || fieldsJson || [];
      if (Array.isArray(fields)) {
        for (const fld of fields) {
          const cyclesRes = await request.get(`${API_BASE}/fields/${fld.id}/crop-cycles`, { headers }).catch(() => null);
          if (cyclesRes && cyclesRes.ok()) {
            const cyclesJson = await cyclesRes.json();
            const cycles = cyclesJson.data || cyclesJson || [];
            if (Array.isArray(cycles)) {
              for (const cyc of cycles) {
                await request.delete(`${API_BASE}/crop-cycles/${cyc.id}`, { headers }).catch(() => {});
              }
            }
          }
          const soilRes = await request.get(`${API_BASE}/fields/${fld.id}/soil-records`, { headers });
          if (soilRes.ok()) {
            const soilJson = await soilRes.json();
            const soils = soilJson.data || soilJson || [];
            if (Array.isArray(soils)) {
              for (const s of soils) {
                await request.delete(`${API_BASE}/soil-records/${s.id}`, { headers }).catch(() => {});
              }
            }
          }
          await request.delete(`${API_BASE}/fields/${fld.id}`, { headers }).catch(() => {});
        }
      }
    }
    await request.delete(`${API_BASE}/farms/${farm.id}`, { headers }).catch(() => {});
  }
}

export function attachConsoleAudit(page) {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  return { consoleErrors, pageErrors };
}
