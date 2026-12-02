# Test Report: saucedemo-e2e-playwright-ts

| | |
|---|---|
| **Application under test** | Sauce Demo (https://www.saucedemo.com/) |
| **Prepared by** | Padmaja Davuluri |
| **Date of run** | 2 December 2026 |
| **Browser** | Chromium, through Playwright (desktop Chrome profile) |
| **Environments** | Local run on Windows; GitHub Actions run on Ubuntu with Node 22 |

## 1. Result

**All 27 tests passed. None failed, none were flaky and none were skipped.**

- 25 tests check the application. The other 2 are the setup steps: the health check and the one-time login.
- The local run took about 1 minute.
- The GitHub Actions run passed on a clean machine, from `npm ci` to the full suite. The type check, the `@critical` gate and the full suite all ran, and the report was uploaded as a build artifact.
- No retries were used locally. CI allows one retry, and no test needed it.

| Module | Scenarios | Test cases | Automated | Passed |
|---|---|---|---|---|
| Authentication and access (AUTH) | 5 | 9 | 9 | 9 |
| Catalogue (CAT) | 2 | 5 | 4 | 4 |
| Cart (CART) | 2 | 4 | 4 | 4 |
| Checkout (CHK) | 5 | 9 | 6 | 6 |
| Resilience (RES) | 4 | 4 | 1 | 1 |
| Journey (JRN) | 1 | 1 | 1 | 1 |
| **Total** | **19** | **32** | **25** | **25** |

Twelve of the automated tests carry `@critical` and also run first in CI as a fast gate: the valid, invalid, locked-out and no-session login tests, the complete purchase, both totals tests and the journey.

## 2. What was checked

- **Access control:** a valid login works. A wrong password, an unknown user, an empty username, an empty password and the locked-out user are all refused with the correct message. The products and cart pages are refused without a session. Logout ends the session.
- **Catalogue:** the default order is name A to Z, and all four sort options order the products correctly, with prices compared as numbers.
- **Cart:** adding one and several items, the badge count, the cart contents with names, prices and quantities, items kept across pages, and removing from both the products page and the cart page.
- **Checkout:** a complete order, each missing customer field, and the overview totals. The expected item total, tax and total come from an independent calculator (8% tax, rounded to the cent), not from the page.
- **Resilience:** `performance_glitch_user` completes a purchase. The test waits for each state with a longer limit and uses no fixed sleeps.
- **Journey:** one purchase from login to logout. The test also watched the application's own requests and page errors the whole way, and found none.

## 3. Defect

| ID | Summary | Severity | Test case |
|---|---|---|---|
| DEF-01 | An order can be completed with an empty cart, and no warning is shown at any step. The overview shows an item total of $0 and a total of $0.00, and Finish shows "Thank you for your order!" | Medium: it breaks a business rule, but it does not block a normal purchase | TC-CHK-05-01 |

DEF-01 is documented and not automated on purpose. A test that expects the wrong behaviour would pass and hide the defect, and a test that expects the correct behaviour would fail on every run.

## 4. Observations

These are noted, not logged as defects, because there is no specification to say what is correct.

- **OBS-01:** on the empty-cart overview, the item total is shown as `$0`, while the tax and total use two decimals (`$0.00`).
- **OBS-02:** the postal code field accepts any letters, numbers or symbols, with no length limit. Checkout only checks that the field is filled.
- **OBS-03:** the "Generate PDF order" receipt shows the order date, the customer's name and postal code, the items, and the item total, tax and total. It has no order number.

## 5. Not automated

| Test case | Reason |
|---|---|
| TC-CAT-02-01 Detail page matches the list | Low risk. Names and prices are already asserted in the cart and checkout. First candidate to automate with more time. |
| TC-CHK-04-01, TC-CHK-04-02 Cancel checkout | Low risk, and the expected page after Cancel is not specified. |
| TC-CHK-05-01 Empty-cart checkout | Records defect DEF-01, see section 3. |
| TC-RES-02-01, 03-01, 04-01 Special users (`problem_user`, `error_user`, `visual_user`) | Exploratory. These accounts misbehave on purpose, so their results are explored, not asserted. They were not explored in this run, so no observations are recorded for them. |

## 6. Limitations and risks

- The tests depend on the live public site. If Sauce Demo changes or is unavailable, the health check fails first and the rest of the run is skipped.
- Only Chromium was run. Other browsers and mobile layouts are not covered.
- Visual layout and images are not checked by the automated tests.
- The tests run in parallel, and they are independent: each one starts from a fresh browser with its own session.

The full list is in `docs/test-plan.md`.

## 7. How to reproduce

```
npm install
npx playwright install chromium
npm test
npm run report
```
