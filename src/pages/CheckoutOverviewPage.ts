import type { Locator, Page } from '@playwright/test';
import { parsePriceToCents, type OrderTotals } from '../utils/pricing';

export class CheckoutOverviewPage {
  readonly path = '/checkout-step-two.html';
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemQuantities: Locator;
  readonly paymentInfo: Locator;
  readonly shippingInfo: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemQuantities = page.getByTestId('item-quantity');
    this.paymentInfo = page.getByTestId('payment-info-value');
    this.shippingInfo = page.getByTestId('shipping-info-value');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  /** The three amounts shown on the page, in cents. Compare them with calculateTotals(). */
  async displayedTotals(): Promise<OrderTotals> {
    const [subtotal, tax, total] = await Promise.all([
      this.subtotalLabel.innerText(),
      this.taxLabel.innerText(),
      this.totalLabel.innerText(),
    ]);
    return {
      itemTotalCents: parsePriceToCents(subtotal),
      taxCents: parsePriceToCents(tax),
      totalCents: parsePriceToCents(total),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
