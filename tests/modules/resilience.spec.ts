import { test, expect } from '../../src/fixtures';
import { customers } from '../../src/data/customers';
import { messages } from '../../src/data/messages';
import { products } from '../../src/data/products';
import { users } from '../../src/data/users';

/**
 * Module RES: resilience and special users (SC-RES-01).
 * SC-RES-02 to SC-RES-04 (problem, error and visual users) are exploratory,
 * so their observations go in TEST_REPORT.md. Test cases: docs/test-cases.md, section 7.
 */

// performance_glitch_user is slow on purpose. The test waits for each expected state
// with a longer limit and never uses a fixed sleep, so a fast response does not slow it down.
const SLOW_MS = 20_000;

test.describe('RES: delayed responses', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // Scenario: SC-RES-01 Delayed responses | Priority: P2 | Type: Positive
  // Checks: a full purchase works for the delayed user, waiting for each state instead of sleeping.
  test('TC-RES-01-01 Complete a purchase as the delayed user', async ({
    page,
    loginPage,
    inventoryPage,
    header,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    test.setTimeout(90_000);

    await loginPage.goto();
    await loginPage.login(users.performanceGlitch);
    await expect(page).toHaveURL(new RegExp(inventoryPage.path), { timeout: SLOW_MS });
    await expect(inventoryPage.title).toHaveText('Products', { timeout: SLOW_MS });

    await inventoryPage.addToCart(products.backpack.name);
    await expect(header.cartBadge).toHaveText('1', { timeout: SLOW_MS });

    await header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack.name], { timeout: SLOW_MS });
    await cartPage.checkout();
    await expect(page).toHaveURL(new RegExp(checkoutInfoPage.path), { timeout: SLOW_MS });

    await checkoutInfoPage.submit(customers.valid);
    await expect(page).toHaveURL(new RegExp(checkoutOverviewPage.path), { timeout: SLOW_MS });

    await checkoutOverviewPage.finish();
    await expect(page).toHaveURL(new RegExp(checkoutCompletePage.path), { timeout: SLOW_MS });
    await expect(checkoutCompletePage.header).toHaveText(messages.orderComplete, { timeout: SLOW_MS });
  });
});
