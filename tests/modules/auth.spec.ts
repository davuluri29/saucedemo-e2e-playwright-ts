import { test, expect } from '../../src/fixtures';
import { allProducts } from '../../src/data/products';
import { messages, notLoggedIn } from '../../src/data/messages';
import { users, PASSWORD } from '../../src/data/users';

/**
 * Module AUTH: authentication and access (SC-AUTH-01 to SC-AUTH-05).
 * Test cases: docs/test-cases.md, section 3.
 */

// Login and access tests must start without a session.
// The logout test at the end uses the saved standard_user session instead.
test.describe('AUTH: without a session', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // Scenario: SC-AUTH-01 Valid login | Priority: P1 | Type: Positive
  // Checks: standard_user reaches the products page with the full catalogue and no error.
  test('TC-AUTH-01-01 Login with a valid user', { tag: '@critical' }, async ({
    page,
    loginPage,
    inventoryPage,
    header,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.standard);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await expect(header.cartLink).toBeVisible();
    await expect(loginPage.errorMessage).toHaveCount(0);
  });

  // Scenario: SC-AUTH-02 Invalid credentials | Priority: P1 | Type: Negative
  // Checks: each invalid combination shows the correct error and the user stays on the login page.
  const invalidLogins = [
    {
      id: 'TC-AUTH-02-01',
      title: 'Wrong password',
      username: users.standard.username,
      password: 'wrong_password',
      message: messages.loginMismatch,
    },
    {
      id: 'TC-AUTH-02-02',
      title: 'Unknown username',
      username: 'unknown_user',
      password: PASSWORD,
      message: messages.loginMismatch,
    },
    {
      id: 'TC-AUTH-02-03',
      title: 'Empty username (password filled)',
      username: '',
      password: PASSWORD,
      message: messages.usernameRequired,
    },
    {
      id: 'TC-AUTH-02-04',
      title: 'Empty password (username filled)',
      username: users.standard.username,
      password: '',
      message: messages.passwordRequired,
    },
  ];

  for (const data of invalidLogins) {
    test(`${data.id} ${data.title}`, { tag: '@critical' }, async ({ page, loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login({ username: data.username, password: data.password });

      await expect(loginPage.errorMessage).toHaveText(data.message);
      await expect(loginPage.loginButton).toBeVisible();
      await expect(page).not.toHaveURL(/inventory\.html/);
      await expect(inventoryPage.items).toHaveCount(0);
    });
  }

  // Scenario: SC-AUTH-03 Locked-out user | Priority: P1 | Type: Negative
  // Checks: locked_out_user is refused with the locked-out message and sees no products.
  test('TC-AUTH-03-01 Locked-out user is refused', { tag: '@critical' }, async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut);

    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(inventoryPage.items).toHaveCount(0);
  });

  // Scenario: SC-AUTH-04 Access without login | Priority: P1 | Type: Negative
  // Checks: protected pages opened directly show the login page with the "not logged in" message.
  const protectedPages = [
    { id: 'TC-AUTH-04-01', title: 'Products page without a session', path: '/inventory.html' },
    { id: 'TC-AUTH-04-02', title: 'Cart page without a session', path: '/cart.html' },
  ];

  for (const data of protectedPages) {
    test(`${data.id} ${data.title}`, { tag: '@critical' }, async ({ page, loginPage, inventoryPage }) => {
      await page.goto(data.path);

      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.errorMessage).toHaveText(notLoggedIn(data.path));
      await expect(inventoryPage.items).toHaveCount(0);
    });
  }
});

test.describe('AUTH: with the saved session', () => {
  // Scenario: SC-AUTH-05 Logout | Priority: P3 | Type: Positive
  // Checks: logout returns to the login page and ends the session, so a protected page is refused.
  test('TC-AUTH-05-01 Logout ends the session', async ({ page, inventoryPage, header, loginPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.title).toHaveText('Products');

    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.username).toBeVisible();

    await page.goto(inventoryPage.path);
    await expect(loginPage.errorMessage).toHaveText(notLoggedIn(inventoryPage.path));
  });
});
