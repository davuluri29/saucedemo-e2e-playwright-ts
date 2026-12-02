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
    // 1. Health check. If it fails, everything below is skipped.
    {
      name: 'health',
      testMatch: /health\.setup\.ts/,
    },
    // 2. One-time login as standard_user. The session is saved to .auth/standard.json.
    {
      name: 'auth',
      testMatch: /auth\.setup\.ts/,
      dependencies: ['health'],
    },
    // 3. The tests. Each one starts from the saved standard_user session.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/standard.json' },
      dependencies: ['auth'],
    },
  ],
});
