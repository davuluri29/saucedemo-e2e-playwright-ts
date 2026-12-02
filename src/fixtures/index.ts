import { test as base, expect } from '@playwright/test';
import { HeaderComponent } from '../components/HeaderComponent';
import { users, type UserKey } from '../data/users';
import { CartPage } from '../pages/CartPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  header: HeaderComponent;
  /** Replaces the saved standard_user session by logging in as another user through the login screen. */
  loginAs: (user: UserKey) => Promise<void>;
}

/**
 * Every test starts logged in as standard_user, using the session saved by auth.setup.ts.
 * - Login tests start without a session: test.use({ storageState: { cookies: [], origins: [] } })
 * - Tests for another user call loginAs('problem'), for example.
 */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),
  header: async ({ page }, use) => use(new HeaderComponent(page)),

  loginAs: async ({ context, loginPage }, use) => {
    await use(async (user) => {
      await context.clearCookies();
      await loginPage.goto();
      await loginPage.login(users[user]);
    });
  },
});

export { expect };
