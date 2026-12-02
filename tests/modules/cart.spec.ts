import { test, expect } from '../../src/fixtures';
import { products, type Product } from '../../src/data/products';
import { formatCents } from '../../src/utils/pricing';

/**
 * Module CART: add and remove items (SC-CART-01, SC-CART-02).
 * Test cases: docs/test-cases.md, section 5.
 * Every test starts logged in as standard_user with an empty cart,
 * because each test gets a fresh browser from the saved session.
 */

/** What the cart page must list, built from the product data and in the order the items were added. */
function expectedRows(items: Product[]) {
  return {
    names: items.map((p) => p.name),
    prices: items.map((p) => formatCents(p.priceCents)),
    quantities: items.map(() => '1'),
  };
}

test.describe('CART: add items', () => {
  // Scenario: SC-CART-01 Add items to cart | Priority: P2 | Type: Positive
  // Checks: one item added from the products page shows "Remove", the badge shows 1,
  // and the cart lists that item with the right name, price and quantity.
  test('TC-CART-01-01 Add one item', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack.name);

    await expect(inventoryPage.item(products.backpack.name).getByRole('button')).toHaveText('Remove');
    await expect(header.cartBadge).toHaveText('1');

    await header.openCart();
    const rows = expectedRows([products.backpack]);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText(rows.names);
    await expect(cartPage.itemPrices).toHaveText(rows.prices);
    await expect(cartPage.itemQuantities).toHaveText(rows.quantities);
  });

  // Scenario: SC-CART-01 Add items to cart | Priority: P2 | Type: Positive
  // Checks: three items are added, the badge shows 3, and the same three items stay in the cart
  // after going to the cart, back to the shop, and to the cart again.
  test('TC-CART-01-02 Add several items and keep them across pages', async ({
    inventoryPage,
    header,
    cartPage,
  }) => {
    const chosen = [products.backpack, products.bikeLight, products.onesie];

    await inventoryPage.goto();
    for (const product of chosen) {
      await inventoryPage.addToCart(product.name);
    }
    for (const product of chosen) {
      await expect(inventoryPage.item(product.name).getByRole('button')).toHaveText('Remove');
    }
    await expect(header.cartBadge).toHaveText('3');

    const rows = expectedRows(chosen);

    await header.openCart();
    await expect(cartPage.items).toHaveCount(3);
    await expect(cartPage.itemNames).toHaveText(rows.names);
    await expect(cartPage.itemPrices).toHaveText(rows.prices);
    await expect(cartPage.itemQuantities).toHaveText(rows.quantities);

    await cartPage.continueShoppingButton.click();
    await header.openCart();
    await expect(cartPage.items).toHaveCount(3);
    await expect(cartPage.itemNames).toHaveText(rows.names);
    await expect(cartPage.itemPrices).toHaveText(rows.prices);
    await expect(cartPage.itemQuantities).toHaveText(rows.quantities);
    await expect(header.cartBadge).toHaveText('3');
  });
});

test.describe('CART: remove items', () => {
  // Both tests start with the Backpack and the Bike Light in the cart.
  test.beforeEach(async ({ inventoryPage, header }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.addToCart(products.bikeLight.name);
    await expect(header.cartBadge).toHaveText('2');
  });

  // Scenario: SC-CART-02 Remove items from cart | Priority: P2 | Type: Positive
  // Checks: removing from the products page resets that button, updates the badge,
  // and leaves only the other item in the cart.
  test('TC-CART-02-01 Remove from the products page', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.removeFromCart(products.backpack.name);

    await expect(inventoryPage.item(products.backpack.name).getByRole('button')).toHaveText('Add to cart');
    await expect(header.cartBadge).toHaveText('1');

    await header.openCart();
    const rows = expectedRows([products.bikeLight]);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText(rows.names);
    await expect(cartPage.itemPrices).toHaveText(rows.prices);
  });

  // Scenario: SC-CART-02 Remove items from cart | Priority: P2 | Type: Positive
  // Checks: removing from the cart page deletes that row, keeps the other row unchanged,
  // and updates the badge.
  test('TC-CART-02-02 Remove from the cart page', async ({ header, cartPage }) => {
    await header.openCart();
    await cartPage.remove(products.backpack.name);

    const rows = expectedRows([products.bikeLight]);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText(rows.names);
    await expect(cartPage.itemPrices).toHaveText(rows.prices);
    await expect(cartPage.itemQuantities).toHaveText(rows.quantities);
    await expect(header.cartBadge).toHaveText('1');
  });
});
