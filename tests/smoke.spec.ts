import { test, expect } from '@playwright/test';

test('home page loads', async ({ page }) => {
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  await expect(page.locator('body')).toContainText(/SEAblings|Sign in|community/i);
});

test('guidelines page loads', async ({ page }) => {
  await page.goto('/guidelines');
  await expect(page.getByRole('heading', { name: 'Community Guidelines' })).toBeVisible();
  await expect(page.getByText('No hate, harassment, threats, or doxxing.')).toBeVisible();
});

test('feed page shows sign-in gate when signed out', async ({ page }) => {
  await page.goto('/feed');
  await expect(page.getByRole('heading', { name: /SEAblings Only/i }).first()).toBeVisible();
  await expect(page.getByLabel(/email/i)).toBeVisible();
});

test('post page renders not-found state for missing post', async ({ page }) => {
  await page.goto('/posts/999999999');
  await expect(page.getByText(/Not found|Loading post/i)).toBeVisible();
});

test('feed API supports filters', async ({ request }) => {
  const res = await request.get('/api/feed?lang=en&q=asean&kind=text&limit=5');
  expect(res.status()).toBe(200);
  const data = await res.json();
  expect(Array.isArray(data)).toBeTruthy();
  expect(data.length).toBeLessThanOrEqual(5);
});

test('post API returns 404 for missing post', async ({ request }) => {
  const res = await request.get('/api/posts/999999999');
  expect(res.status()).toBe(404);
});

test('report API requires auth', async ({ request }) => {
  const res = await request.post('/api/reports', { data: { postId: 1, reason: 'test' } });
  expect(res.status()).toBe(401);
});

test('account export requires auth', async ({ request }) => {
  const res = await request.get('/api/account/export');
  expect(res.status()).toBe(401);
});

test('manifest is served', async ({ request }) => {
  const res = await request.get('/manifest.webmanifest');
  expect(res.status()).toBe(200);
  const json = await res.json();
  expect(json.name).toMatch(/SEAblings/);
});
