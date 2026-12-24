import { test, expect } from '@playwright/test'
import { login, snap } from './helpers'

test('public pages render without horizontal overflow', async ({ page }, testInfo) => {
  const pages = [
    ['landing', '/', /order\./i],
    ['hotel-login', '/hotel/login', /sign in/i],
    ['hotel-register', '/hotel/register', /register|create/i],
    ['admin-login', '/admin/login', /sign in/i],
    ['not-found', '/does-not-exist', /off the menu/i],
    ['menu-invalid', '/menu/not-a-real-code', /menu not available/i]
  ]
  for (const [name, path, text] of pages) {
    await page.goto(path)
    await expect(page.getByText(text).first()).toBeVisible()
    await snap(page, testInfo, name)
  }
})

test('customer menu renders', async ({ page }, testInfo) => {
  await page.goto('/menu/spicegarden1?table=5')
  await expect(page.getByRole('heading', { name: 'Spice Garden' })).toBeVisible()
  await expect(page.getByText('Paneer Tikka').first()).toBeVisible()
  await snap(page, testInfo, 'customer-menu')
  await page.getByRole('button', { name: /info & feedback/i }).click()
  await snap(page, testInfo, 'customer-info')
})

test('hotel dashboard tabs render', async ({ page }, testInfo) => {
  await login(page, '/hotel/login', 'owner@demo.com')
  await expect(page).toHaveURL(/hotel\/dashboard/)
  for (const tab of ['orders', 'menu', 'analytics', 'feedback', 'tables', 'profile', 'frames']) {
    await page.goto(`/hotel/dashboard?tab=${tab}`)
    await expect(page.locator('h2.page-title').first()).toBeVisible()
    await snap(page, testInfo, `dashboard-${tab}`)
  }
  await page.goto('/hotel/qr-posters')
  await expect(page.getByText(/print/i).first()).toBeVisible()
  await snap(page, testInfo, 'qr-posters')
})

test('pending restaurant sees review notice', async ({ page }, testInfo) => {
  await login(page, '/hotel/login', 'pending@demo.com')
  await expect(page.getByText(/under review/i)).toBeVisible()
  await snap(page, testInfo, 'account-pending')
})

test('admin dashboard renders', async ({ page }, testInfo) => {
  await login(page, '/admin/login', 'admin@demo.com')
  await expect(page.getByRole('heading', { name: 'Restaurants' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'View Spice Garden' })).toBeVisible()
  await snap(page, testInfo, 'admin-dashboard')
  await page.getByRole('button', { name: 'View Spice Garden' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await snap(page, testInfo, 'admin-detail')
})
