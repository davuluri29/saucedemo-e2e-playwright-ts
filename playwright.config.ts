import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',

  // Tests are independent (each gets a fresh browser context), so they run in parallel.
  // CI runners are small, so CI uses 2 workers. If parallel runs prove unstable,
  // set fullyParallel to false and workers to 1.
  fullyParallel: true,
  workers: isCI ? 2 : undefined,

  // One retry in CI only, so real failures are not hidden by repeated reruns.
  retries: isCI ? 1 : 0,
  forbidOnly: isCI,

  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://www.saucedemo.com',

    // Sauce Demo marks elements with data-test, so getByTestId() uses that attribute.
    testIdAttribute: 'data-test',

    // Evidence kept only for failed tests.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    // Runs first: health check, then one-time login. If it fails, the tests below are skipped.
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
  ],
});
