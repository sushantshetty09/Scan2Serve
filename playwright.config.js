import { defineConfig, devices } from '@playwright/test'

// Runs against the local emulator stack: `npm run emulators`, `npm run seed`, then `npm run test:e2e`.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  outputDir: 'tests/e2e/.results',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'desktop', testMatch: /pages\.spec/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', testMatch: /pages\.spec/, use: { ...devices['Pixel 5'], viewport: { width: 375, height: 780 } } },
    // Flows change emulator data (approve, orders), so they run after the screenshot passes.
    { name: 'flows', testMatch: /flows\.spec/, dependencies: ['desktop', 'phone'], use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }
  ],
  webServer: {
    command: 'npm run dev:local -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000
  }
})
