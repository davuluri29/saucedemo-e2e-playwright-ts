# Scenarios: saucedemo-e2e-playwright-ts

| | |
|---|---|
| **Application under test** | Sauce Demo (https://www.saucedemo.com/) |
| **Prepared by** | Padmaja Davuluri |
| **Date** | 2 December 2026 |
| **Version** | 1.1 |
| **Related documents** | `docs/test-plan.md` (strategy), `docs/test-cases.md` (detailed test cases) |

---

## 1. How to read this document

This document lists every scenario identified for Sauce Demo, grouped by module, with a brief description, its risk, whether it is positive or negative, and the decision to automate or not, with the reason. Scenarios are business situations. Their detailed, step-by-step test cases are in `docs/test-cases.md`.

### 1.1 Codes

| Code | Module | Spec file |
|---|---|---|
| AUTH | Authentication and access | `tests/modules/auth.spec.ts` |
| CAT | Catalogue | `tests/modules/catalogue.spec.ts` |
| CART | Cart | `tests/modules/cart.spec.ts` |
| CHK | Checkout | `tests/modules/checkout.spec.ts` |
| RES | Resilience and special users | `tests/modules/resilience.spec.ts` |
| JRN | End-to-end journey | `tests/journeys/purchase-journey.spec.ts` |

### 1.2 ID format
- **Scenario:** `SC-<module>-<number>`, for example `SC-CHK-02`
- **Test case:** `TC-<module>-<scenario number>-<number>`, for example `TC-CHK-02-01`

### 1.3 Priority
- **P1 Critical:** failure blocks the purchase journey or access control
- **P2 High:** failure breaks an important feature
- **P3 Medium:** failure affects convenience
- **P4 Low:** edge or cosmetic behaviour

### 1.4 Other columns
- **Type:** Positive (valid input and expected behaviour), Negative (invalid input or blocked access), Exploratory (observed manually)
- **TCs:** number of test cases under the scenario
- **Auto:** Yes means automated, No means documented only
- **@critical:** the P1 flows that also run as a fast first gate in CI

---

## 2. Authentication and access (AUTH)

| ID | Scenario | What is validated | Priority | Type | TCs | Auto | @critical |
|---|---|---|---|---|---|---|---|
| SC-AUTH-01 | Valid login | `standard_user` logs in and lands on the products page with the catalogue displayed | P1 | Positive | 1 | Yes | Yes |
| SC-AUTH-02 | Invalid credentials | Login is refused for a wrong password, an unknown username, an empty username (password filled) and an empty password (username filled). The correct error is shown for each and the user stays on the login page | P1 | Negative | 4 | Yes | Yes |
| SC-AUTH-03 | Locked-out user | `locked_out_user` is refused with the locked-out message | P1 | Negative | 1 | Yes | Yes |
| SC-AUTH-04 | Access without login | Opening the products page and the cart directly, without a session, is refused and the user is sent to the login page | P1 | Negative | 2 | Yes | Yes |
| SC-AUTH-05 | Logout | A logged-in user logs out and returns to the login page. The session ends, and a protected page opened afterwards is refused | P3 | Positive | 1 | Yes | No |

**Automation reasons**
- **01 to 04:** login and access control guard everything else, and they are stable and repeatable. These are the highest-risk entry points.
- **05:** quick to automate, and also exercised as the last step of the journey.

---

## 3. Catalogue (CAT)

| ID | Scenario | What is validated | Priority | Type | TCs | Auto | @critical |
|---|---|---|---|---|---|---|---|
| SC-CAT-01 | Sort products | The default order is name A to Z. Each of the four sort options (name A to Z, name Z to A, price low to high, price high to low) orders the products correctly, with prices compared as numbers, not as text | P2 | Positive | 4 | Yes | No |
| SC-CAT-02 | Product detail matches list | Opening a product shows the same name, description and price as the list | P3 | Positive | 1 | No | No |

**Automation reasons**
- **01:** deterministic, data-driven, and a good check of correct ordering.
- **02 (not automated):** read-only display with low business impact. Names and prices are already asserted in the cart and checkout, so it is checked manually. First candidate to automate with more time.

---

## 4. Cart (CART)

| ID | Scenario | What is validated | Priority | Type | TCs | Auto | @critical |
|---|---|---|---|---|---|---|---|
| SC-CART-01 | Add items to cart | One item and several items are added. Buttons change to "Remove", the badge count is correct, and the cart lists exactly the selected items, with names, prices and quantities matching the product data. The items stay in the cart when moving between pages | P2 | Positive | 2 | Yes | No |
| SC-CART-02 | Remove items from cart | An item is removed from the catalogue page and from the cart page. The removed item is gone, the others stay unchanged, and the badge updates | P2 | Positive | 2 | Yes | No |

**Automation reasons**
- **01 and 02:** core steps of the purchase path, with a data-integrity check that the same items are carried from the catalogue into the cart.

---

## 5. Checkout (CHK)

| ID | Scenario | What is validated | Priority | Type | TCs | Auto | @critical |
|---|---|---|---|---|---|---|---|
| SC-CHK-01 | Complete purchase | With valid customer details, the order is completed, the confirmation page is shown and the cart is cleared | P1 | Positive | 1 | Yes | Yes |
| SC-CHK-02 | Required customer information | Each of first name, last name and postal code, when missing, shows the correct error and blocks the next step | P2 | Negative | 3 | Yes | No |
| SC-CHK-03 | Order totals | The overview shows the same items and prices as the cart. The item total equals the sum of prices, tax is 8% rounded to the cent, and the total equals item total plus tax. Checked for one item and for several | P1 | Positive | 2 | Yes | Yes |
| SC-CHK-04 | Cancel checkout | Cancelling from the information page and from the overview page returns the user to the cart or catalogue with items kept | P3 | Positive | 2 | No | No |
| SC-CHK-05 | Checkout with empty cart | Observe whether the application lets a user check out with nothing in the cart. Observed on 2 December 2026: it does, with no warning, and the order completes with a total of $0.00. Recorded as a defect | P3 | Exploratory | 1 | No | No |

**Automation reasons**
- **01 and 03:** the revenue path and the money calculation. A failure here has the highest business impact.
- **02:** the main negative path in checkout, data-driven over the three fields.
- **04 (not automated):** simple navigation with no money or data impact. First candidate to automate with more time.
- **05 (not automated):** an exploratory observation. The result is recorded in `TEST_REPORT.md`, and it is not a pass or fail check.

---

## 6. Resilience and special users (RES)

| ID | Scenario | What is validated | Priority | Type | TCs | Auto | @critical |
|---|---|---|---|---|---|---|---|
| SC-RES-01 | Delayed responses | `performance_glitch_user` logs in and completes a purchase, with the tests waiting correctly and no fixed sleeps | P2 | Positive | 1 | Yes | No |
| SC-RES-02 | `problem_user` behaviour | Explore the known defects of this user, for example in product display and cart actions | P4 | Exploratory | 1 | No | No |
| SC-RES-03 | `error_user` behaviour | Explore how errors appear during actions | P4 | Exploratory | 1 | No | No |
| SC-RES-04 | `visual_user` behaviour | Explore layout differences | P4 | Exploratory | 1 | No | No |

**Automation reasons**
- **01:** shows that the framework waits for the application, not for a fixed time.
- **02 to 04 (not automated):** these users are built to misbehave, so outcomes are unstable by design. They are explored, and defects are documented as known issues in `TEST_REPORT.md`.

---

## 7. End-to-end journey (JRN)

| ID | Scenario | What is validated | Priority | Type | TCs | Auto | @critical |
|---|---|---|---|---|---|---|---|
| SC-JRN-01 | Purchase journey | The full customer path in one flow, as below | P1 | Positive | 1 | Yes | Yes |

**Steps of the journey**
1. Log in through the login page as `standard_user`
2. Browse the catalogue and sort the products
3. Add several items to the cart
4. Verify the cart holds exactly the selected items
5. Proceed to checkout and enter valid customer details
6. Verify the overview items and totals
7. Complete the order and verify the confirmation, with the cart cleared
8. Log out
9. Throughout, assert that there are no failed requests to the application's own origin and no uncaught page errors

**Scenarios it also exercises:** `SC-AUTH-01`, `SC-AUTH-05`, `SC-CAT-01`, `SC-CART-01`, `SC-CHK-01`, `SC-CHK-03`. The module tests check each of these in detail, and the journey proves that they work together from start to end.

---

## 8. Summary

| Code | Module | Scenarios | Test cases | Automated scenarios | Automated test cases |
|---|---|---|---|---|---|
| AUTH | Authentication and access | 5 | 9 | 5 | 9 |
| CAT | Catalogue | 2 | 5 | 1 | 4 |
| CART | Cart | 2 | 4 | 2 | 4 |
| CHK | Checkout | 5 | 9 | 3 | 6 |
| RES | Resilience and special users | 4 | 4 | 1 | 1 |
| JRN | End-to-end journey | 1 | 1 | 1 | 1 |
| | **Total** | **19** | **32** | **13** | **25** |

**Balance:** positive and negative scenarios appear in every module that has input or access rules. Negative scenarios cover invalid login, locked-out access, blocked direct access and missing checkout information. The scenarios not automated are explained above and in section 6.3 of the test plan.

---

## 9. Not covered

These low-risk behaviours are not part of the scenario set. None sits on the purchase or access-control path, and each is a candidate if more time were available:
- Adding an item to the cart from the product detail page (the list page path is covered)
- "Continue shopping" navigation from the cart
- The menu's "Reset App State" and "About" links
- The "Generate PDF order" button on the order confirmation page. The receipt shows the date, name, postal code, items and totals, and no order number
- Checkout field content rules beyond "required". Observed on 2 December 2026: the postal code accepts any letters, numbers or symbols with no length limit, so there is no format rule to test
