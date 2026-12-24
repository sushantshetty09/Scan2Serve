import { test, expect } from '@playwright/test'
import { login } from './helpers'

// These flows change emulator data; run `npm run seed` before repeating them.

test('customer order goes through the kitchen and gets rated', async ({ browser }) => {
  const guest = `E2E Guest ${Date.now()}`
  const customer = await (await browser.newContext()).newPage()
  const kitchen = await (await browser.newContext()).newPage()

  await customer.goto('/menu/spicegarden1?table=5')
  await customer.getByRole('button', { name: 'Add Paneer Tikka', exact: true }).first().click()
  await customer.getByRole('button', { name: 'Add one Paneer Tikka' }).first().click()
  await customer.getByRole('button', { name: /2 items/ }).click()
  const sheet = customer.getByRole('dialog', { name: 'Your order' })
  await sheet.locator('#customerName').fill(guest)
  await sheet.getByRole('button', { name: /place order/i }).click()
  await expect(customer.getByText(/order placed/i)).toBeVisible()
  await expect(customer.getByLabel('Order progress')).toBeVisible()

  await login(kitchen, '/hotel/login', 'owner@demo.com')
  const ticket = kitchen.locator('div, article, li')
    .filter({ hasText: guest })
    .filter({ has: kitchen.getByRole('button', { name: /^mark/i }) })
    .last()
  for (const step of ['preparing', 'ready', 'served']) {
    await ticket.getByRole('button', { name: new RegExp(`mark ${step}`, 'i') }).click()
    if (step !== 'served') await expect(ticket.getByRole('button', { name: /^mark/i })).not.toHaveText(new RegExp(step, 'i'))
  }

  await expect(customer.getByRole('radiogroup', { name: 'Rating' })).toBeVisible({ timeout: 15_000 })
  await customer.getByRole('radio', { name: '5 stars' }).click()
  await customer.getByLabel('Comment').fill('Lovely food')
  await customer.getByRole('button', { name: /send|submit/i }).click()
  await expect(customer.getByText(/thank you for your feedback/i)).toBeVisible()
})

test('customer can call a waiter and the kitchen sees it', async ({ browser }) => {
  const customer = await (await browser.newContext()).newPage()
  await customer.goto('/menu/spicegarden1?table=7')
  await customer.getByRole('button', { name: 'Call waiter' }).click()
  await expect(customer.getByText(/staff notified/i)).toBeVisible()

  const kitchen = await (await browser.newContext()).newPage()
  await login(kitchen, '/hotel/login', 'owner@demo.com')
  const handle = kitchen.getByRole('button', { name: 'Mark table 7 handled' }).first()
  await expect(handle).toBeVisible()
  await handle.click()
})

test('admin approves the pending restaurant', async ({ page }) => {
  await login(page, '/admin/login', 'admin@demo.com')
  await page.getByRole('button', { name: 'Approve Coastal Curry House' }).click()
  await expect(page.getByText(/coastal curry house approved/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Approve Coastal Curry House' })).toHaveCount(0)
})
