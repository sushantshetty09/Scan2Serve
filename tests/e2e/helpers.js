import { expect } from '@playwright/test'

export const PASSWORD = 'demo1234'

export const login = async (page, path, email) => {
  await page.goto(path)
  await page.locator('#email').fill(email)
  await page.locator('#password').fill(PASSWORD)
  await page.getByRole('button', { name: /sign in/i }).click()
}

/** Saves a full-page screenshot and fails if the page scrolls sideways. */
export const snap = async (page, testInfo, name) => {
  // Live Firestore listeners keep the network busy, so wait for fonts and a short settle instead of networkidle.
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  await page.screenshot({ path: `tests/e2e/screenshots/${testInfo.project.name}/${name}.png`, fullPage: true })
  expect(overflow, `${name} overflows horizontally by ${overflow}px`).toBeLessThanOrEqual(0)
}
