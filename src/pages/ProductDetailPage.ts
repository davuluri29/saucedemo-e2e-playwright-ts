import type { Locator, Page } from '@playwright/test';

export class ProductDetailPage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly backToProducts: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.backToProducts = page.getByTestId('back-to-products');
  }
}
