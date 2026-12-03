# Framework Design: saucedemo-e2e-playwright-ts

| | |
|---|---|
| **Prepared by** | Padmaja Davuluri |
| **Date** | 2 December 2026 |
| **Version** | 1.1 |
| **Related documents** | `docs/test-plan.md` (strategy), `docs/scenarios.md`, `docs/test-cases.md` |

---

## 1. Purpose

This document explains how the automation is built, why it is built that way, and how to extend it. It is written so a reviewer can follow the structure, and so a new tester can add a test without changing the framework.

## 2. Architecture

![Framework architecture](images/architecture.png)

[Open the diagram as SVG](images/architecture.svg)

**How to read it:** tests describe what is checked and hold the assertions. Fixtures prepare the starting state. Page objects know how to find and use each page. Data and utilities supply expected values, independent of the screen. Playwright drives the browser and produces the evidence.

### 2.1 Design patterns used

| Pattern | What it means here | Where it lives |
|---|---|---|
| **Layered architecture** | Each layer has one job and only calls the layer below it | The whole structure |
| **Page Object Model** | One class per page holds that page's locators and actions, so a change to the page is fixed in one place | `src/pages/` |
| **Component object** | A part shared by many pages (the header with cart badge, menu and logout) gets its own class, instead of being repeated in every page object | `src/components/` |
| **Fixture-based setup** | Tests receive their page objects and a ready logged-in browser from Playwright fixtures, instead of repeating the steps | `src/fixtures/` |
| **Data-driven testing** | One test runs over a list of inputs (for example four sort options), and each shows as its own result | `tests/modules/` with `src/data/` |
| **Single source of truth for data** | Expected names, prices and texts are defined once and reused | `src/data/` |
| **Independent expected values** | Expected totals are calculated from the data, not read back from the page | `src/utils/pricing.ts` |
| **Setup project** | A health check and a one-time login run before the tests and gate them | `tests/setup/` |

## 3. Folder structure

```
saucedemo-e2e-playwright-ts/
├─ .github/workflows/e2e.yml          CI workflow
├─ docs/                              test-plan, scenarios, test-cases, framework-design
├─ src/
│  ├─ pages/
│  │  ├─ LoginPage.ts
│  │  ├─ InventoryPage.ts
│  │  ├─ ProductDetailPage.ts
│  │  ├─ CartPage.ts
│  │  ├─ CheckoutInfoPage.ts
│  │  ├─ CheckoutOverviewPage.ts
│  │  └─ CheckoutCompletePage.ts
│  ├─ components/
│  │  └─ HeaderComponent.ts           cart badge, menu, logout
│  ├─ fixtures/
│  │  └─ index.ts                     extends Playwright's test with custom fixtures
│  ├─ data/
│  │  ├─ users.ts
│  │  ├─ products.ts
│  │  ├─ customers.ts
│  │  └─ messages.ts
│  └─ utils/
│     └─ pricing.ts                   price and tax calculator
├─ tests/
│  ├─ setup/
│  │  ├─ health.setup.ts              pre-run health check
│  │  └─ auth.setup.ts                logs in once and saves the session
│  ├─ modules/
│  │  ├─ auth.spec.ts
│  │  ├─ catalogue.spec.ts
│  │  ├─ cart.spec.ts
│  │  ├─ checkout.spec.ts
│  │  └─ resilience.spec.ts
│  └─ journeys/
│     └─ purchase-journey.spec.ts
├─ playwright.config.ts
├─ tsconfig.json
├─ package.json
├─ .gitignore
├─ README.md
└─ TEST_REPORT.md
```

### 3.1 What each folder is for

| Folder or file | Purpose |
|---|---|
| `docs/` | The test plan, scenarios, test cases and this design document |
| `docs/images/` | Diagrams used by the documents |
| `src/pages/` | One class per page of the application. Each holds that page's locators and actions |
| `src/components/` | Parts shared by several pages, such as the header |
| `src/fixtures/index.ts` | The single entry point for tests. It extends Playwright's `test` with our fixtures and re-exports it, so every spec imports `test` and `expect` from one place |
| `src/data/` | Test data and expected texts, typed |
| `src/utils/` | Small helper code that is not a page and not data, such as the price and tax calculator |
| `tests/setup/` | Steps that run once before the tests: health check and login |
| `tests/modules/` | Detailed tests, one file per application area |
| `tests/journeys/` | The end-to-end flow across areas |
| `playwright.config.ts` | Run settings: URL, timeouts, retries, reporters, projects |
| `.github/workflows/` | The CI pipeline |

## 4. Layers and responsibilities

| Layer | Responsibility | Must not |
|---|---|---|
| **Tests** | State the scenario, run the steps, hold every assertion | Contain locators or hard-coded data |
| **Fixtures** | Prepare the starting state (a logged-in browser and ready page objects) | Assert what a test is checking |
| **Page objects** | Locators and actions for one page | Contain assertions or test data |
| **Data** | Users, products, customers and expected texts, typed | Contain logic |
| **Utilities** | Calculate expected prices and tax | Read values from the screen |
| **Configuration** | Base URL, timeouts, retries, reporters, projects | Contain test logic |

## 5. Page objects

- One class per page. Each takes Playwright's `page` and exposes actions such as `login(username, password)`, `addToCart(product)`, `sortBy(option)` and `fillDetails(customer)`.
- Elements are found with the application's **`data-test` attributes**, which are the most stable option on this app. Where none exists, a role or visible-text locator is used.
- Page objects return values (for example the list of product names) so tests can assert on them. **The assertion stays in the test**, so a reader sees what is being checked.
- `HeaderComponent` is shared by every page after login: cart badge, menu and logout.

## 6. Fixtures and login

Playwright's built-in fixtures (`page`, `context`, `request`) are extended with custom fixtures through `test.extend`, in `src/fixtures/index.ts`. Every spec imports `test` and `expect` from there.

| Fixture | Provides |
|---|---|
| `loginPage`, `inventoryPage`, `productDetailPage`, `cartPage` | A page object for that page, ready to use |
| `checkoutInfoPage`, `checkoutOverviewPage`, `checkoutCompletePage` | A page object for each checkout step |
| `header` | The shared header: cart badge, menu and logout |
| `loginAs(user)` | Replaces the saved session by logging in through the login page as another user, for example `loginAs('problem')` |

Filling the cart is done in the test itself, through the page objects and the product data (a small helper or a `beforeEach`). This keeps the starting state visible in the test, so a reader sees which items are in the cart.

**Pre-run setup** is a chain of Playwright "setup" projects: `health`, then `auth`, then the test project. If one fails, everything after it is skipped, so the run shows one clear cause.

1. **Health check (`health.setup.ts`):** the base URL answers with success, and the login page loads with its username and password fields visible and the login button enabled.
2. **Login setup (`auth.setup.ts`):** `standard_user` logs in through the login page, and the session is saved to `.auth/standard.json`, which is excluded from source control. The step fails with a clear message if nothing was saved.

**How each group of tests starts**

| Tests | Starting state |
|---|---|
| Catalogue, cart, checkout | Reuse the saved `standard_user` session, with an empty cart |
| Authentication (login, locked-out, no session) | Fresh browser with no session, set by `test.use({ storageState: { cookies: [], origins: [] } })` |
| Logout | Reuses the saved session, then logs out |
| End-to-end journey | Fresh browser, logs in through the login page as its first step |
| `performance_glitch_user` | Fresh browser, logs in through the login page as that user |

Each test runs in its own browser context, so tests are independent and need no logout between them.

**Confirmed:** reusing the saved session works with this application. The saved file holds the browser's cookies and storage, and the products page opens from it without logging in. This was confirmed on 2 December 2026. No fallback to logging in through the screen was needed.

## 7. Test data and calculation

- **Data files** hold users, products (name and price), customers (valid and with a missing field) and expected texts. Tests choose data by name, for example `products.backpack`.
- **`pricing.ts`** works in **whole cents** to avoid decimal rounding errors. Tax is 8% of the item total, rounded to the nearest cent, and total is item total plus tax.
- **The source of truth is the data file, not the screen.** Expected names, prices and totals come from `products.ts` and `pricing.ts`. A test compares what the page shows with these, so a wrong price on the page cannot also be the expected value.

## 8. Test writing conventions

- **Header comment** on every test, listing the scenario, the test cases covered, the risk, the type and what is verified (format in section 2.1 of the test plan).
- **Titles start with the scenario ID**, for example `SC-CHK-02 required customer information`, so `--grep SC-CHK-02` runs one scenario.
- **Data-driven tests** use a loop over a data array, so each variant is a separate result in the report.
- **`test.step()`** is used in the journey, so the report shows each step.
- **One tag:** `@critical` on the P1 flows.
- **No fixed sleeps** and no dependence on the order of tests.

## 9. Waiting and stability

- Playwright **waits for elements to be ready** before acting, and **web-first assertions retry** until the expected state appears or the timeout is reached.
- A **flaky test** is one that passes and fails intermittently without any change to the code or the application, usually from timing, shared state or the environment. The design avoids these causes: no fixed sleeps, independent tests, and data that does not depend on earlier tests.
- For `performance_glitch_user`, a longer timeout is set **for that test only**, after measuring the delay on the first run. Other tests keep the default.

## 10. Error handling and failure evidence

| Situation | How it is handled |
|---|---|
| Site unreachable or login broken | The health check fails, dependent tests are skipped, and one clear message is reported |
| A test fails | Screenshot, video and trace are kept for that test |
| Intermittent failure | One retry in CI and none locally, so real failures are not hidden |
| Wrong text or value | The assertion shows expected and actual values |
| Network or script problems during the journey | Failed requests to the application's own origin and uncaught page errors are recorded and asserted to be none. Third-party requests are ignored |
| Known defect of a special user | Recorded as a known issue in `TEST_REPORT.md`, not as a framework failure |

## 11. Configuration (`playwright.config.ts`)

| Setting | Value |
|---|---|
| Base URL | `https://www.saucedemo.com` |
| Projects | `setup`, then `chromium` (which depends on `setup`) |
| Parallelism | Fully parallel. CI uses 2 workers; locally the default. Falls back to serial if parallel runs prove unstable |
| Retries | 1 in CI, 0 locally |
| Reporters | HTML report and a console list |
| Failure evidence | Screenshot, video and trace kept on failure |
| Timeouts | Default test and assertion timeouts, with the longer one only for the delayed-response test |

## 12. Running the suite

| Command | Purpose |
|---|---|
| `npm test` | Run everything |
| `npm run test:modules` | Module tests only |
| `npm run test:e2e` | The end-to-end journey |
| `npm run test:critical` | The P1 flows (`@critical`) |
| `npx playwright test --grep SC-CHK-02` | One scenario by ID |
| `npm run report` | Open the HTML report |
| `npm run typecheck` | Check the TypeScript without running tests |

**CI (`e2e.yml`):** on every push, the workflow installs Node and the Chromium browser, runs the health check, runs the `@critical` flows first and then the full suite, and uploads the HTML report as an artifact.

## 13. How to add a new test

1. **Add the scenario** to `docs/scenarios.md` with an ID, priority, type and the automate decision.
2. **Add the test case** to `docs/test-cases.md` with precondition, data, steps and the expected result.
3. **Add data** if needed in `src/data/`, for example a new product or expected message.
4. **Add page-object methods** if the page needs a new action. Keep assertions out of them.
5. **Write the test** in the right module spec, starting with the header comment and the scenario ID in the title. Use an existing fixture for the starting state.
6. **Run it** with `--grep <ID>`, then run the full suite.

## 14. Design decisions and trade-offs

| Decision | Reason | Trade-off |
|---|---|---|
| Assertions in tests, not page objects | A reader sees what is checked | Slightly more code in tests |
| Saved session for most tests | Faster and tests start at the point they need | An extra setup step, and the saved session must stay valid |
| Fixtures for page objects and login | Short tests with no repeated setup | Fixtures must be understood to follow a test |
| Expected values from data and a calculator | Catches wrong values on the page | The data files need to be kept current |
| Module tests plus one journey | Precise failures, plus proof the whole flow works | Some steps are checked twice |
| Built-in HTML report | Nothing extra to install | No long-term trend history |
| One tag, folders and scenario IDs for selection | Simple and traceable | Less granular than many tags |
| Chromium only | Keeps the run fast and simple | Other browsers are future work |
| No BDD layer | Fewer moving parts within the time-box | Scenarios are in documents, not feature files |

## 15. Limitations

See section 16 of the test plan. In short: UI-level checks only, special users explored but not automated, and results depend on the public site being available.
