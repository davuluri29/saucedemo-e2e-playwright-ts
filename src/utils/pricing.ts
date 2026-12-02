/**
 * Price and tax calculator. It works in whole cents, so no decimal rounding
 * errors can occur, and it is independent of the screen: expected totals are
 * calculated from the product data, never read back from the page.
 */

/** Sales tax shown by the application at checkout. */
export const TAX_RATE_PERCENT = 8;

export interface Priced {
  priceCents: number;
}

export interface OrderTotals {
  itemTotalCents: number;
  taxCents: number;
  totalCents: number;
}

export function sumCents(items: readonly Priced[]): number {
  return items.reduce((sum, item) => sum + item.priceCents, 0);
}

/**
 * Tax is 8% of the item total, rounded to the nearest cent.
 * A tie (exactly half a cent) cannot occur: 8% of a whole number of cents
 * is a multiple of 2/25 of a cent, which is never exactly 0.5.
 */
export function taxCents(itemTotalCents: number): number {
  return Math.round((itemTotalCents * TAX_RATE_PERCENT) / 100);
}

export function calculateTotals(items: readonly Priced[]): OrderTotals {
  const itemTotalCents = sumCents(items);
  const tax = taxCents(itemTotalCents);
  return { itemTotalCents, taxCents: tax, totalCents: itemTotalCents + tax };
}

/** 2999 -> "$29.99" */
export function formatCents(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const remainder = String(cents % 100).padStart(2, '0');
  return `$${dollars}.${remainder}`;
}

/** Reads the first price in a text and returns cents: "Item total: $39.98" -> 3998, "$0" -> 0 */
export function parsePriceToCents(text: string): number {
  const match = text.match(/\$(\d+)(?:\.(\d{1,2}))?/);
  if (!match) {
    throw new Error(`No price found in text: "${text}"`);
  }
  const dollars = Number(match[1]);
  const cents = match[2] ? Number(match[2].padEnd(2, '0')) : 0;
  return dollars * 100 + cents;
}
