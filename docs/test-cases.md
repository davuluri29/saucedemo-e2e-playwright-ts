# Test Cases: saucedemo-e2e-playwright-ts

| | |
|---|---|
| **Application under test** | Sauce Demo (https://www.saucedemo.com/) |
| **Prepared by** | Padmaja Davuluri |
| **Date** | 2 December 2026 |
| **Version** | 1.0 |
| **Related documents** | `docs/test-plan.md` (strategy), `docs/scenarios.md` (scenarios) |

---

## 1. How to read this document

Each scenario in `docs/scenarios.md` has one or more test cases here. A test case gives its starting state (precondition), the data used, the steps, and the expected result with the assertions that check it.

- **ID format:** `TC-<module>-<scenario number>-<number>`, for example `TC-CHK-02-01`
- **Auto:** Yes means automated, No means manual or exploratory
- **Expected results** were confirmed against the live application on 2 December 2026
- **Data names** (for example `products.backpack`) refer to the data files in `src/data/`, listed in section 2
- **Precondition "Logged in (saved session)"** means the test starts from the saved `standard_user` session, so no login steps are repeated. "Logged out" means a fresh browser with no session

## 2. Test data and expected texts

### 2.1 Users (`users.ts`)

| Name | Username | Password |
|---|---|---|
| standard | `standard_user` | `secret_sauce` |
| lockedOut | `locked_out_user` | `secret_sauce` |
| performanceGlitch | `performance_glitch_user` | `secret_sauce` |
| problem, error, visual | `problem_user`, `error_user`, `visual_user` | `secret_sauce` |

### 2.2 Products (`products.ts`)

| Key | Name | Price |
|---|---|---|
| backpack | Sauce Labs Backpack | $29.99 |
| bikeLight | Sauce Labs Bike Light | $9.99 |
| boltTShirt | Sauce Labs Bolt T-Shirt | $15.99 |
| fleeceJacket | Sauce Labs Fleece Jacket | $49.99 |
| onesie | Sauce Labs Onesie | $7.99 |
| redTShirt | Test.allTheThings() T-Shirt (Red) | $15.99 |

### 2.3 Customers (`customers.ts`)

| Key | First name | Last name | Postal code |
|---|---|---|---|
| valid | Test | User | 12345 |
| noFirstName | *(empty)* | User | 12345 |
| noLastName | Test | *(empty)* | 12345 |
| noPostalCode | Test | User | *(empty)* |

### 2.4 Expected texts (`messages.ts`)

| Key | Text |
|---|---|
| loginMismatch | `Epic sadface: Username and password do not match any user in this service` |
| usernameRequired | `Epic sadface: Username is required` |
| passwordRequired | `Epic sadface: Password is required` |
| lockedOut | `Epic sadface: Sorry, this user has been locked out.` |
| notLoggedIn(page) | `Epic sadface: You can only access '<page>' when you are logged in.` where `<page>` is the requested path, for example `/inventory.html` |
| firstNameRequired | `Error: First Name is required` |
| lastNameRequired | `Error: Last Name is required` |
| postalCodeRequired | `Error: Postal Code is required` |
| orderComplete | `Thank you for your order!` |
| orderDispatched | `Your order has been dispatched, and will arrive just as fast as the pony can get there!` |
| paymentInfo | `SauceCard #31337` |
| shippingInfo | `Free Pony Express Delivery!` |

### 2.5 Price calculation rule
Tax is 8% of the item total, **rounded to the nearest cent**. Total is item total plus tax. The test calculator works in whole cents to avoid decimal rounding errors, and it is **independent of the screen**: it uses `products.ts`, not values read from the page.

| Example | Item total | Tax | Total |
|---|---|---|---|
| Backpack | $29.99 | $2.40 | $32.39 |
| Backpack + Bike Light | $39.98 | $3.20 | $43.18 |

---

## 3. Authentication and access (AUTH)

### SC-AUTH-01 Valid login

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-AUTH-01-01 | Login with a valid user | Logged out, on the login page | standard user | 1. Enter username<br>2. Enter password<br>3. Click Login | URL ends with `/inventory.html`<br>Page heading is "Products"<br>Six products are displayed<br>The cart icon is visible<br>No error message is shown | Yes |

### SC-AUTH-02 Invalid credentials (data-driven)

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-AUTH-02-01 | Wrong password | Logged out, on the login page | `standard_user` / `wrong_password` | 1. Enter username and password<br>2. Click Login | Error text equals `loginMismatch`<br>The user stays on the login page (login button still visible, no products shown) | Yes |
| TC-AUTH-02-02 | Unknown username | As above | `unknown_user` / `secret_sauce` | As above | Error text equals `loginMismatch`<br>The user stays on the login page | Yes |
| TC-AUTH-02-03 | Empty username (password filled) | As above | *(empty)* / `secret_sauce` | 1. Leave username empty<br>2. Enter password<br>3. Click Login | Error text equals `usernameRequired`<br>The user stays on the login page | Yes |
| TC-AUTH-02-04 | Empty password (username filled) | As above | `standard_user` / *(empty)* | 1. Enter username<br>2. Leave password empty<br>3. Click Login | Error text equals `passwordRequired`<br>The user stays on the login page | Yes |

### SC-AUTH-03 Locked-out user

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-AUTH-03-01 | Locked-out user is refused | Logged out, on the login page | lockedOut | 1. Enter username and password<br>2. Click Login | Error text equals `lockedOut`<br>The user stays on the login page<br>No products are shown | Yes |

### SC-AUTH-04 Access without login (data-driven)

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-AUTH-04-01 | Products page without a session | Fresh browser, no session | Path `/inventory.html` | 1. Open `/inventory.html` directly | The login page is shown<br>Error text equals `notLoggedIn('/inventory.html')`<br>No products are shown | Yes |
| TC-AUTH-04-02 | Cart page without a session | Fresh browser, no session | Path `/cart.html` | 1. Open `/cart.html` directly | The login page is shown<br>Error text equals `notLoggedIn('/cart.html')` | Yes |

### SC-AUTH-05 Logout

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-AUTH-05-01 | Logout ends the session | Logged in (saved session), on the products page | standard user | 1. Open the menu<br>2. Click Logout<br>3. Open `/inventory.html` directly | After step 2: the login page is shown with the login form visible<br>After step 3: error text equals `notLoggedIn('/inventory.html')` | Yes |

---

## 4. Catalogue (CAT)

### SC-CAT-01 Sort products (data-driven)

Precondition for all: logged in (saved session), on the products page. On first load the default order is **Name (A to Z)**, and this is asserted at the start of the test.

| TC ID | Title | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|
| TC-CAT-01-01 | Name A to Z | Option "Name (A to Z)" | 1. Choose the sort option | Product names equal the product data sorted A to Z (starting with Sauce Labs Backpack, ending with Test.allTheThings() T-Shirt (Red))<br>All six products are still shown | Yes |
| TC-CAT-01-02 | Name Z to A | Option "Name (Z to A)" | As above | Product names equal the product data sorted Z to A (starting with Test.allTheThings() T-Shirt (Red), ending with Sauce Labs Backpack) | Yes |
| TC-CAT-01-03 | Price low to high | Option "Price (low to high)" | As above | Prices, read as numbers, never decrease down the list<br>The first product is Sauce Labs Onesie ($7.99) and the last is Sauce Labs Fleece Jacket ($49.99)<br>The set of six products is unchanged | Yes |
| TC-CAT-01-04 | Price high to low | Option "Price (high to low)" | As above | Prices, read as numbers, never increase down the list<br>The first product is Sauce Labs Fleece Jacket ($49.99) and the last is Sauce Labs Onesie ($7.99)<br>The set of six products is unchanged | Yes |

*Note:* two products cost $15.99, so the price tests assert numeric order and the first and last items, not the exact position of the two tied products.

### SC-CAT-02 Product detail matches list

| TC ID | Title | Precondition | Test data | Steps | Expected result | Auto |
|---|---|---|---|---|---|---|
| TC-CAT-02-01 | Detail page matches the list | Logged in, on the products page | Any product | 1. Note the product's name, description and price in the list<br>2. Click the product name | The detail page shows the same name, description and price | No (manual) |

---

## 5. Cart (CART)

### SC-CART-01 Add items to cart

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-CART-01-01 | Add one item | Logged in (saved session), cart empty, on the products page | products.backpack | 1. Click Add to cart on the Backpack<br>2. Open the cart | After step 1: the button reads "Remove" and the cart badge shows 1<br>After step 2: the cart lists exactly one item: Sauce Labs Backpack, $29.99, quantity 1 | Yes |
| TC-CART-01-02 | Add several items and keep them across pages | As above | products.backpack, bikeLight, onesie | 1. Add the three items<br>2. Open the cart<br>3. Click Continue Shopping<br>4. Open the cart again | After step 1: all three buttons read "Remove" and the badge shows 3<br>After steps 2 and 4: the cart lists exactly those three items, each with the name and price from the product data and quantity 1, and the badge still shows 3 | Yes |

### SC-CART-02 Remove items from cart

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-CART-02-01 | Remove from the products page | Logged in, cart holds Backpack and Bike Light, on the products page | products.backpack | 1. Click Remove on the Backpack<br>2. Open the cart | The Backpack button reads "Add to cart" and the badge shows 1<br>The cart lists only Sauce Labs Bike Light, $9.99 | Yes |
| TC-CART-02-02 | Remove from the cart page | Logged in, cart holds Backpack and Bike Light, on the cart page | products.backpack | 1. Click Remove on the Backpack | The Backpack row is gone<br>The Bike Light row remains unchanged ($9.99)<br>The badge shows 1 | Yes |

---

## 6. Checkout (CHK)

### SC-CHK-01 Complete purchase

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-CHK-01-01 | Complete an order | Logged in (saved session), cart holds the Backpack, on the cart page | customers.valid | 1. Click Checkout<br>2. Enter first name, last name and postal code<br>3. Click Continue<br>4. Click Finish<br>5. Click Back Home | After step 3: the page heading is "Checkout: Overview"<br>After step 4: the heading is "Checkout: Complete!", the title text equals `orderComplete` and the message equals `orderDispatched`<br>The cart badge is not displayed<br>After step 5: the products page is shown with an empty cart | Yes |

### SC-CHK-02 Required customer information (data-driven)

Precondition for all: logged in (saved session), cart holds the Backpack, on the "Checkout: Your Information" page.

| TC ID | Title | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|
| TC-CHK-02-01 | Missing first name | customers.noFirstName | 1. Fill the fields<br>2. Click Continue | Error text equals `firstNameRequired`<br>The user stays on the information page; the overview is not shown | Yes |
| TC-CHK-02-02 | Missing last name | customers.noLastName | As above | Error text equals `lastNameRequired`<br>The user stays on the information page | Yes |
| TC-CHK-02-03 | Missing postal code | customers.noPostalCode | As above | Error text equals `postalCodeRequired`<br>The user stays on the information page | Yes |

### SC-CHK-03 Order totals

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-CHK-03-01 | Totals for one item | Logged in (saved session), cart holds the Backpack, on the information page | customers.valid | 1. Fill the details<br>2. Click Continue | The overview lists Sauce Labs Backpack at $29.99<br>"Item total: $29.99", "Tax: $2.40", "Total: $32.39", matching the calculator<br>Payment information shows `paymentInfo` and shipping shows `shippingInfo` | Yes |
| TC-CHK-03-02 | Totals for several items | As above, with Backpack and Bike Light in the cart | customers.valid | As above | The overview lists the same two items and prices as the cart<br>"Item total: $39.98", "Tax: $3.20", "Total: $43.18", matching the calculator (confirmed on the live site) | Yes |

### SC-CHK-04 Cancel checkout

| TC ID | Title | Precondition | Test data | Steps | Expected result | Auto |
|---|---|---|---|---|---|---|
| TC-CHK-04-01 | Cancel from the information page | Logged in, cart holds an item, on the information page | Backpack | 1. Click Cancel | The user leaves checkout and the item is still in the cart. Record the page shown | No (manual) |
| TC-CHK-04-02 | Cancel from the overview page | Logged in, cart holds an item, on the overview page | Backpack | 1. Click Cancel | The user leaves checkout and the item is still in the cart. Record the page shown | No (manual) |

### SC-CHK-05 Checkout with empty cart

| TC ID | Title | Precondition | Test data | Steps | Observed result (2 December 2026) | Auto |
|---|---|---|---|---|---|---|
| TC-CHK-05-01 | Check out with nothing in the cart | Logged in, cart empty | customers.valid | 1. Open the cart<br>2. Click Checkout<br>3. Fill the details and click Continue<br>4. Click Finish | **Expected business behaviour:** checkout is blocked, or a message explains the cart is empty<br>**Observed:** no warning at any step. The overview shows "Item total: $0", "Tax: $0.00" and "Total: $0.00". Finish shows "Thank you for your order!"<br>**Recorded as defect DEF-01** (an order can be completed with no items). Also noted: the item total is shown as `$0`, while tax and total use two decimals | No (exploratory) |

---

## 7. Resilience and special users (RES)

### SC-RES-01 Delayed responses

| TC ID | Title | Precondition | Test data | Steps | Expected result and assertions | Auto |
|---|---|---|---|---|---|---|
| TC-RES-01-01 | Complete a purchase as the delayed user | Logged out, on the login page | performanceGlitch, products.backpack, customers.valid | 1. Log in<br>2. Add the Backpack to the cart<br>3. Check out with valid details and Finish | Each step completes without any fixed sleep. The tests wait for the expected state, with a longer timeout set for this test only<br>The login reaches the products page<br>The order ends with `orderComplete` | Yes |

### SC-RES-02 to SC-RES-04 Special users (exploratory)

| TC ID | Title | Test data | What to explore | Recorded as | Auto |
|---|---|---|---|---|---|
| TC-RES-02-01 | `problem_user` behaviour | problem user | Login, then the product list (images, details), adding and removing items, the sort control, and the checkout form fields | Observations and known issues in `TEST_REPORT.md` | No (exploratory) |
| TC-RES-03-01 | `error_user` behaviour | error user | Login, then adding and removing items, checkout and Finish. Note any error shown | Observations and known issues in `TEST_REPORT.md` | No (exploratory) |
| TC-RES-04-01 | `visual_user` behaviour | visual user | Login, then compare layout and images with the standard user | Observations and known issues in `TEST_REPORT.md` | No (exploratory) |

---

## 8. End-to-end journey (JRN)

### SC-JRN-01 Purchase journey

| TC ID | Title | Precondition | Test data | Steps and assertions | Auto |
|---|---|---|---|---|---|
| TC-JRN-01-01 | Full purchase from login to logout | Logged out, on the login page | standard user, products.backpack, bikeLight, onesie, customers.valid | **Step 1** Log in. Assert the products page with six products<br>**Step 2** Sort by Price (low to high). Assert prices never decrease<br>**Step 3** Add the three items. Assert the badge shows 3<br>**Step 4** Open the cart. Assert exactly those three items, with names and prices from the product data, quantity 1<br>**Step 5** Checkout and enter valid details. Assert the overview heading<br>**Step 6** Assert the overview items and prices match the cart, and the item total, tax and total match the calculator<br>**Step 7** Finish. Assert `orderComplete`, `orderDispatched` and that the badge is not displayed<br>**Step 8** Back Home, then log out. Assert the login page is shown<br>**Throughout:** assert no failed requests to the application's own origin and no uncaught page errors (third-party requests ignored) | Yes |

---

## 9. Summary

| Code | Module | Scenarios | Test cases | Automated test cases | Not automated |
|---|---|---|---|---|---|
| AUTH | Authentication and access | 5 | 9 | 9 | 0 |
| CAT | Catalogue | 2 | 5 | 4 | 1 (manual) |
| CART | Cart | 2 | 4 | 4 | 0 |
| CHK | Checkout | 5 | 9 | 6 | 3 (manual, exploratory) |
| RES | Resilience and special users | 4 | 4 | 1 | 3 (exploratory) |
| JRN | End-to-end journey | 1 | 1 | 1 | 0 |
| | **Total** | **19** | **32** | **25** | **7** |

**Defects and observations from exploration** (details go in `TEST_REPORT.md`):
- **DEF-01:** an order can be completed with an empty cart, with no warning (`TC-CHK-05-01`)
- **OBS-01:** on the empty-cart overview, the item total is shown as `$0`, while tax and total use two decimals
- **OBS-02:** the postal code field accepts any letters, numbers or symbols with no length limit. The checkout only checks that the field is filled
- **OBS-03:** the "Generate PDF order" receipt shows the order date, the customer's name and postal code under "Ship to", the items, and the item total, tax and total. It has no order number. There is no specification to say whether it should, so this is noted and not logged as a defect
