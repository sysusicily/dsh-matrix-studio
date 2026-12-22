import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e/office',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 20_000 },
  retries: 0,
  reporter: [['list']],
  outputDir: './e2e-artifacts/test-results',
  globalSetup: './e2e/office/setup.ts',
  globalTeardown: './e2e/office/teardown.ts',
  use: {
    ...devices['Desktop Chrome'],
    locale: 'zh-CN',
    baseURL: process.env.E2E_OFFICE_URL,
    headless: Boolean(process.env.CI) || process.env.E2E_OFFICE_HEADLESS === '1',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    acceptDownloads: true,
  },
})
