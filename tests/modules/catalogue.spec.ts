import { test, expect } from '../../src/fixtures';
import { allProducts, products } from '../../src/data/products';
import type { SortOption } from '../../src/pages/InventoryPage';

/**
 * Module CAT: catalogue (SC-CAT-01 sorting).
 * SC-CAT-02 (detail page matches list) is checked manually, see docs/scenarios.md.
 * Test cases: docs/test-cases.md, section 4.
 * Every test starts logged in as standard_user, using the saved session.
 */

// Expected values come from the product data, never from the page.
const namesAtoZ = allProducts.map((p) => p.name).sort();
const namesZtoA = [...namesAtoZ].reverse();

test.describe('CAT: sort products', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    // The default order is Name (A to Z). This is checked at the start of every test.
    await expect(inventoryPage.itemNames).toHaveText(namesAtoZ);
  });

  // Scenario: SC-CAT-01 Sort products | Priority: P2 | Type: Positive
  // Checks: sorting by name gives the exact order from the product data, with all six products shown.
  const sortByName: { id: string; title: string; option: SortOption; expected: string[] }[] = [
    { id: 'TC-CAT-01-01', title: 'Name A to Z', option: 'az', expected: namesAtoZ },
    { id: 'TC-CAT-01-02', title: 'Name Z to A', option: 'za', expected: namesZtoA },
  ];

  for (const data of sortByName) {
    test(`${data.id} ${data.title}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(data.option);

      await expect(inventoryPage.itemNames).toHaveText(data.expected);
      await expect(inventoryPage.items).toHaveCount(allProducts.length);
    });
  }

  // Scenario: SC-CAT-01 Sort products | Priority: P2 | Type: Positive
  // Checks: sorting by price orders the prices as numbers, with the cheapest and dearest at the ends.
  // Two products cost $15.99, so the tests check the numeric order and the two ends,
  // not the position of the two tied products.
  const sortByPrice: {
    id: string;
    title: string;
    option: SortOption;
    first: (typeof products)[keyof typeof products];
    last: (typeof products)[keyof typeof products];
    ascending: boolean;
  }[] = [
    {
      id: 'TC-CAT-01-03',
      title: 'Price low to high',
      option: 'lohi',
      first: products.onesie,
      last: products.fleeceJacket,
      ascending: true,
    },
    {
      id: 'TC-CAT-01-04',
      title: 'Price high to low',
      option: 'hilo',
      first: products.fleeceJacket,
      last: products.onesie,
      ascending: false,
    },
  ];

  for (const data of sortByPrice) {
    test(`${data.id} ${data.title}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(data.option);

      const prices = await inventoryPage.pricesInCents();
      const expectedOrder = [...prices].sort((a, b) => (data.ascending ? a - b : b - a));
      expect(prices, 'prices are not in numeric order').toEqual(expectedOrder);

      const names = await inventoryPage.names();
      expect(names[0]).toBe(data.first.name);
      expect(names[names.length - 1]).toBe(data.last.name);
      expect(prices[0]).toBe(data.first.priceCents);
      expect(prices[prices.length - 1]).toBe(data.last.priceCents);

      // The set of six products is unchanged.
      expect([...names].sort()).toEqual(namesAtoZ);
    });
  }
});
