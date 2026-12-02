import type { Locator, Page } from '@playwright/test';

export class CheckoutCompletePage {
  readonly path = '/checkout-complete.html';
  readonly header: Locator;
  readonly text: Locator;
  readonly backHomeButton: Locator;

  constructor(private readonly page: Page) {
    this.header = page.getByTestId('complete-header');
    this.text = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
