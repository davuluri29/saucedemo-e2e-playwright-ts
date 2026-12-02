import { test, expect } from '../../src/fixtures';
import { allProducts, products } from '../../src/data/products';
import { customers } from '../../src/data/customers';
import { messages } from '../../src/data/messages';
import { users } from '../../src/data/users';
import { calculateTotals, formatCents } from '../../src/utils/pricing';

/**
 * Journey JRN: one full purchase from login to logout (SC-JRN-01).
 * Test case: docs/test-cases.md, section 8.
 * The module tests check each area in detail. This test proves they work together,
 * and watches the application's own requests and page errors the whole way through.
 */

test.describe('JRN: purchase journey', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // Scenario: SC-JRN-01 Purchase journey | Priority: P1 | Type: Positive
  // Checks: login, sort, add three items, cart, checkout, totals, confirmation and logout in one run,
  // with no failed requests to the application's own origin and no uncaught page errors.
  test('TC-JRN-01-01 Full purchase from login to logout', { tag: '@critical' }, async ({
    page,
    baseURL,
    loginPage,
    inventoryPage,
    header,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    const origin = new URL(baseURL ?? 'https://www.saucedemo.com').origin;
    const problems: string[] = [];

    // Only the application's own origin is watched. Third-party requests are ignored.
    page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
    page.on('requestfailed', (request) => {
      const reason = request.failure()?.errorText ?? 'unknown';
      // A request cancelled by the browser when the page changes is normal, not a failure.
      if (request.url().startsWith(origin) && !reason.includes('ERR_ABORTED')) {
        problems.push(`request failed: ${request.url()} (${reason})`);
      }
    });
    page.on('response', (response) => {
      if (response.url().startsWith(origin) && response.status() >= 400) {
        problems.push(`HTTP ${response.status()}: ${response.url()}`);
      }
    });

    const chosen = [products.backpack, products.bikeLight, products.onesie];
    const expectedNames = chosen.map((p) => p.name);
    const expectedPrices = chosen.map((p) => formatCents(p.priceCents));

    await test.step('1. Log in and see the full catalogue', async () => {
      await loginPage.goto();
      await loginPage.login(users.standard);
      await expect(page).toHaveURL(new RegExp(inventoryPage.path));
      await expect(inventoryPage.items).toHaveCount(allProducts.length);
    });

    await test.step('2. Sort by price, low to high', async () => {
      await inventoryPage.sortBy('lohi');
      const prices = await inventoryPage.pricesInCents();
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });

    await test.step('3. Add three items', async () => {
      for (const product of chosen) {
        await inventoryPage.addToCart(product.name);
      }
      await expect(header.cartBadge).toHaveText('3');
    });

    await test.step('4. Check the cart', async () => {
      await header.openCart();
      await expect(cartPage.items).toHaveCount(3);
      await expect(cartPage.itemNames).toHaveText(expectedNames);
      await expect(cartPage.itemPrices).toHaveText(expectedPrices);
      await expect(cartPage.itemQuantities).toHaveText(['1', '1', '1']);
    });

    await test.step('5. Check out with valid details', async () => {
      await cartPage.checkout();
      await checkoutInfoPage.submit(customers.valid);
      await expect(inventoryPage.title).toHaveText('Checkout: Overview');
    });

    await test.step('6. Check the overview items and totals', async () => {
      await expect(checkoutOverviewPage.itemNames).toHaveText(expectedNames);
      await expect(checkoutOverviewPage.itemPrices).toHaveText(expectedPrices);
      expect(await checkoutOverviewPage.displayedTotals()).toEqual(calculateTotals(chosen));
    });

    await test.step('7. Finish and see the confirmation', async () => {
      await checkoutOverviewPage.finish();
      await expect(checkoutCompletePage.header).toHaveText(messages.orderComplete);
      await expect(checkoutCompletePage.text).toHaveText(messages.orderDispatched);
      await expect(header.cartBadge).toHaveCount(0);
    });

    await test.step('8. Go back home and log out', async () => {
      await checkoutCompletePage.backHomeButton.click();
      await expect(inventoryPage.title).toHaveText('Products');
      await header.logout();
      await expect(loginPage.loginButton).toBeVisible();
    });

    expect(problems, 'The application reported errors during the journey').toEqual([]);
  });
});
