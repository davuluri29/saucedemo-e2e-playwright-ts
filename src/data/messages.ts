/**
 * Expected texts, confirmed against the live application on 2 December 2026.
 */
export const messages = {
  loginMismatch: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  firstNameRequired: 'Error: First Name is required',
  lastNameRequired: 'Error: Last Name is required',
  postalCodeRequired: 'Error: Postal Code is required',
  orderComplete: 'Thank you for your order!',
  orderDispatched:
    'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
  paymentInfo: 'SauceCard #31337',
  shippingInfo: 'Free Pony Express Delivery!',
} as const;

/** Message shown when a protected page is opened without a session. It names the requested page. */
export function notLoggedIn(path: string): string {
  return `Epic sadface: You can only access '${path}' when you are logged in.`;
}
