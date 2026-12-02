import { test, expect } from '../../src/fixtures';
import { customers, type CustomerKey } from '../../src/data/customers';
import { messages } from '../../src/data/messages';
import { products, type Product } from '../../src/data/products';
import type { HeaderComponent } from '../../src/components/HeaderComponent';
import type { InventoryPage } from '../../src/pages/InventoryPage';
import { calculateTotals, formatCents } from '../../src/utils/pricing';

/**
 * Module CHK: checkout (SC-CHK-01 to SC-CHK-03).
 * SC-CHK-04 (cancel) is manual and SC-CHK-05 (empty cart, defect DEF-01) is exploratory,
 * see docs/scenarios.md. Test cases: docs/test-cases.md, section 6.
 * Every test starts logged in as standard_user with an empty cart.
 */

/** Adds the items on the products page, so each test builds its own starting state. */
async function addToCart(
  { inventoryPage, header }: { inventoryPage: InventoryPage; header: HeaderComponent },
  items: Product[],
) {
  await inventoryPage.goto();
  for (const item of items) {
    await inventoryPage.addToCart(item.name);
  }
  await expect(header.cartBadge).toHaveText(String(items.length));
}

test.describe('CHK: complete a purchase', () => {
  // Scenario: SC-CHK-01 Complete purchase | Priority: P1 | Type: Positive
  // Checks: with valid details the order is completed, the confirmation texts are shown,
  // the cart is emptied, and Back Home returns to the products page.
  test('TC-CHK-01-01 Complete an order', { tag: '@critical' }, async ({
    page,
    inventoryPage,
    header,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await addToCart({ inventoryPage, header }, [products.backpack]);
    await header.openCart();
    await expect(page).toHaveURL(new RegExp(cartPage.path));

    await cartPage.checkout();
    await expect(page).toHaveURL(new RegExp(checkoutInfoPage.path));
    await checkoutInfoPage.submit(customers.valid);

    await expect(page).toHaveURL(new RegExp(checkoutOverviewPage.path));
    await expect(inventoryPage.title).toHaveText('Checkout: Overview');

    await checkoutOverviewPage.finish();
    await expect(page).toHaveURL(new RegExp(checkoutCompletePage.path));
    await expect(inventoryPage.title).toHaveText('Checkout: Complete!');
    await expect(checkoutCompletePage.header).toHaveText(messages.orderComplete);
    await expect(checkoutCompletePage.text).toHaveText(messages.orderDispatched);
    await expect(header.cartBadge).toHaveCount(0);

    await checkoutCompletePage.backHomeButton.click();
    await expect(page).toHaveURL(new RegExp(inventoryPage.path));
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(header.cartBadge).toHaveCount(0);
  });
});

test.describe('CHK: required customer information', () => {
  test.beforeEach(async ({ inventoryPage, header, cartPage }) => {
    await addToCart({ inventoryPage, header }, [products.backpack]);
    await header.openCart();
    await cartPage.checkout();
  });

  // Scenario: SC-CHK-02 Required customer information | Priority: P2 | Type: Negative
  // Checks: each missing field shows its own error and the user stays on the information page.
  const missingFields: { id: string; title: string; customer: CustomerKey; message: string }[] = [
    { id: 'TC-CHK-02-01', title: 'Missing first name', customer: 'noFirstName', message: messages.firstNameRequired },
    { id: 'TC-CHK-02-02', title: 'Missing last name', customer: 'noLastName', message: messages.lastNameRequired },
    { id: 'TC-CHK-02-03', title: 'Missing postal code', customer: 'noPostalCode', message: messages.postalCodeRequired },
  ];

  for (const data of missingFields) {
    test(`${data.id} ${data.title}`, async ({ page, checkoutInfoPage, checkoutOverviewPage }) => {
      await checkoutInfoPage.submit(customers[data.customer]);

      await expect(checkoutInfoPage.errorMessage).toHaveText(data.message);
      await expect(page).toHaveURL(new RegExp(checkoutInfoPage.path));
      await expect(page).not.toHaveURL(new RegExp(checkoutOverviewPage.path));
    });
  }
});

test.describe('CHK: order totals', () => {
  // Scenario: SC-CHK-03 Order totals | Priority: P1 | Type: Positive
  // Checks: the overview lists the chosen items and prices, and the item total, tax and total
  // equal the independent calculator (8% tax, rounded to the cent).
  const orders: { id: string; title: string; items: Product[] }[] = [
    { id: 'TC-CHK-03-01', title: 'Totals for one item', items: [products.backpack] },
    { id: 'TC-CHK-03-02', title: 'Totals for several items', items: [products.backpack, products.bikeLight] },
  ];

  for (const data of orders) {
    test(`${data.id} ${data.title}`, { tag: '@critical' }, async ({
      inventoryPage,
      header,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
    }) => {
      await addToCart({ inventoryPage, header }, data.items);
      await header.openCart();
      await cartPage.checkout();
      await checkoutInfoPage.submit(customers.valid);

      await expect(checkoutOverviewPage.itemNames).toHaveText(data.items.map((p) => p.name));
      await expect(checkoutOverviewPage.itemPrices).toHaveText(data.items.map((p) => formatCents(p.priceCents)));

      const expected = calculateTotals(data.items);
      await expect(checkoutOverviewPage.subtotalLabel).toHaveText(`Item total: ${formatCents(expected.itemTotalCents)}`);
      await expect(checkoutOverviewPage.taxLabel).toHaveText(`Tax: ${formatCents(expected.taxCents)}`);
      await expect(checkoutOverviewPage.totalLabel).toHaveText(`Total: ${formatCents(expected.totalCents)}`);
      expect(await checkoutOverviewPage.displayedTotals()).toEqual(expected);

      await expect(checkoutOverviewPage.paymentInfo).toHaveText(messages.paymentInfo);
      await expect(checkoutOverviewPage.shippingInfo).toHaveText(messages.shippingInfo);
    });
  }
});
