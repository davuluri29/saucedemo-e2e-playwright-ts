/**
 * The six products in the default catalogue. This file is the source of truth
 * for expected names and prices: tests compare the page against these values,
 * and never use values read from the page as the expected result.
 * Prices are stored in whole cents to avoid decimal rounding errors.
 */
export interface Product {
  name: string;
  priceCents: number;
}

export const products = {
  backpack: { name: 'Sauce Labs Backpack', priceCents: 2999 },
  bikeLight: { name: 'Sauce Labs Bike Light', priceCents: 999 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', priceCents: 1599 },
  fleeceJacket: { name: 'Sauce Labs Fleece Jacket', priceCents: 4999 },
  onesie: { name: 'Sauce Labs Onesie', priceCents: 799 },
  redTShirt: { name: 'Test.allTheThings() T-Shirt (Red)', priceCents: 1599 },
} satisfies Record<string, Product>;

export type ProductKey = keyof typeof products;

export const allProducts: Product[] = Object.values(products);
