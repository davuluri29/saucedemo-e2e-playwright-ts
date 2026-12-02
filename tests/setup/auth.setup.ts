import { test, expect } from '@playwright/test';
import { users } from '../../src/data/users';
import { InventoryPage } from '../../src/pages/InventoryPage';
import { LoginPage } from '../../src/pages/LoginPage';

export const STANDARD_SESSION = '.auth/standard.json';

/**
 * Logs in once as standard_user and saves the browser session to a file.
 * The other tests start from this file instead of logging in again.
 * The file is in .gitignore and is never committed.
 */
test('log in as standard_user and save the session', async ({ page, context }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login(users.standard);
  await expect(page).toHaveURL(new RegExp(inventoryPage.path));

  const state = await context.storageState({ path: STANDARD_SESSION });
  expect(
    state.cookies.length + state.origins.length,
    'No session data was saved. Switch the tests to log in through the screen.',
  ).toBeGreaterThan(0);
});
