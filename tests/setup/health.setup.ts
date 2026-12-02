import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';

/**
 * Pre-run health check. If Sauce Demo is down or the login page has changed,
 * this fails once with a clear message and the rest of the run is skipped,
 * instead of dozens of tests failing for the same reason.
 */
test('Sauce Demo is reachable and the login page is usable', async ({ page }) => {
  const loginPage = new LoginPage(page);

  const response = await page.goto(loginPage.path);
  expect(response?.ok(), 'Sauce Demo did not answer with a success status').toBe(true);

  await expect(loginPage.username).toBeVisible();
  await expect(loginPage.password).toBeVisible();
  await expect(loginPage.loginButton).toBeEnabled();
});
