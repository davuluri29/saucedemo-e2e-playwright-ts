import type { Locator, Page } from '@playwright/test';
import type { User } from '../data/users';

export class LoginPage {
  readonly path = '/';
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Accepts empty strings, so the "missing username/password" scenarios can use it too. */
  async login(credentials: Pick<User, 'username' | 'password'>): Promise<void> {
    await this.username.fill(credentials.username);
    await this.password.fill(credentials.password);
    await this.loginButton.click();
  }
}
