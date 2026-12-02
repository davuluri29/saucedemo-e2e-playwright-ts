# Test Plan: saucedemo-e2e-playwright-ts

| | |
|---|---|
| **Application under test** | Sauce Demo (https://www.saucedemo.com/), a public demo e-commerce web app |
| **Prepared by** | Padmaja Davuluri |
| **Date** | 2 December 2026 |
| **Time-box** | About 6 hours of effort |
| **Version** | 1.0 |

---

## 1. Purpose

This plan is the guide to how Sauce Demo is tested: what is covered, how scenarios are prioritised by risk, which are automated and why, how the automation is structured, and how results are reported. The detail lives in the companion documents.

## 2. Document map

| Document | Purpose |
|---|---|
| `docs/test-plan.md` (this file) | Strategy: scope, risk, approach, tools, data, assumptions, limitations |
| `docs/scenarios.md` | All scenarios by module and the end-to-end journey, with the automate or skip decision and reason for each |
| `docs/test-cases.md` | Test cases with precondition, data, steps, expected result at each step, and assertions |
| `docs/framework-design.md` | Architecture diagram, layers, fixtures, conventions, error handling, how to add a test |
| `README.md` | Setup, run commands, report, and a short "why these tests" |
| `TEST_REPORT.md` | Results of the executed run, written after execution |

### 2.1 Traceability and naming

Three levels link a business situation to code:

| Level | Meaning | ID example |
|---|---|---|
| **Scenario** | A business situation, with a risk level and a positive or negative type | `SC-CHK-02` Checkout requires customer information |
| **Test case** | One specific check with data and an expected result | `TC-CHK-02-01` Missing first name shows the first-name error |
| **Automated test** | A Playwright test that implements one or more test cases | One data-driven test covering the three missing-field cases |

Module codes: **AUTH** authentication and access, **CAT** catalogue, **CART** cart, **CHK** checkout, **RES** resilience and special users, **JRN** end-to-end journey.

Every automated test starts with a header comment, and its title starts with the scenario ID:

```ts
/**
 * Covers:     SC-AUTH-02 Invalid credentials
 * Test cases: TC-AUTH-02-01 wrong password, TC-AUTH-02-02 unknown username,
 *             TC-AUTH-02-03 empty username, TC-AUTH-02-04 empty password
 * Risk: P1 | Type: negative
 * Verifies: login is refused, exact error text is shown, user stays on the login page
 */
```

## 3. Scope

### In scope
- **Authentication and access control:** valid and invalid login, locked-out user, blocked direct URL access when not logged in, logout
- **Product catalogue:** listing, sorting, product detail navigation
- **Shopping cart:** add, remove, contents
- **Checkout:** customer information validation, order overview and totals, order completion
- **Resilience:** delayed responses (`performance_glitch_user`)
- **Special user behaviour:** `problem_user`, `error_user` and `visual_user`, explored and documented

### Out of scope
- Performance and load testing
- Penetration testing. "Security" here means access control only
- Backend, API and database validation (the application exposes none)
- Accessibility audit

## 4. Test approach

### 4.1 Risk-based prioritisation
Scenarios are ranked by **business impact × likelihood of failure**.

| Priority | Meaning | Areas |
|---|---|---|
| **P1: Critical** | Failure blocks the core purchase journey or access control | Login, access control, checkout end-to-end, order totals |
| **P2: High** | Failure breaks an important feature | Cart contents, sorting, delayed-response handling |
| **P3: Medium** | Failure affects convenience | Product details, logout, cancel flows |
| **P4: Low** | Edge or cosmetic behaviour | Visual differences, special-user quirks |

### 4.2 Test types
- **Positive:** expected behaviour for valid input
- **Negative and validation:** invalid input, missing fields, blocked access
- **End-to-end:** the full customer journey
- **Exploratory (manual):** special users, and a one-time pass to establish baseline behaviour

Each module contains positive, negative and risk-based scenarios.

### 4.3 Structure of the scenarios
Scenarios are organised **by module**, so every page is covered. One **end-to-end journey** then crosses the modules: login, browse and sort, add items, verify cart, checkout, verify totals, complete order, logout.

## 5. User persona matrix

Sauce Demo has no roles or permissions, but it provides predefined users that behave differently:

| User | Behaviour | How it is used |
|---|---|---|
| `standard_user` | Normal, working user | Main persona for functional and end-to-end checks |
| `locked_out_user` | Login is refused | Access-control negative scenario |
| `problem_user` | Known UI and state defects | Explored; findings documented as known issues |
| `performance_glitch_user` | Delayed responses | Automated check that waiting is reliable without fixed sleeps |
| `error_user` | Errors during some actions | Explored; error handling documented |
| `visual_user` | Layout differences | Explored; documented, not automated |
| *Not logged in* | No session | Direct URL access is blocked |

## 6. Scenarios and automation selection

### 6.1 Overview

| Code | Module | Scenarios | Test cases | Automated scenarios | Automated test cases |
|---|---|---|---|---|---|
| AUTH | Authentication and access | 5 | 9 | 5 | 9 |
| CAT | Catalogue | 2 | 5 | 1 | 4 |
| CART | Cart | 2 | 4 | 2 | 4 |
| CHK | Checkout | 5 | 9 | 3 | 6 |
| RES | Resilience and special users | 4 | 4 | 1 | 1 |
| JRN | End-to-end journey | 1 | 1 | 1 | 1 |
| | **Total** | **19** | **32** | **13** | **25** |

The 13 automated scenarios become about 13 Playwright tests. Data-driven variants (for example four sort orders) appear as separate results in the report. The scenario list and the final counts are in `docs/scenarios.md`.

### 6.2 Selection criteria
A scenario is **automated** when it has high business risk, stable behaviour, a repeatable result, and value as a check on every change. A scenario is **documented but not automated** when it has low risk, is read-only or mainly visual, or its outcome is unstable by design.

| Rationale | Scenarios |
|---|---|
| **Revenue-critical** | Complete purchase, order total calculation |
| **Access control** | Valid login, invalid login, locked-out user, direct URL without login |
| **Core cart behaviour** | Add and remove items |
| **Validation (negative)** | Missing first name, last name or postal code at checkout |
| **Data integrity** | The selected items, names, prices and quantities are the same in the catalogue, cart and checkout overview, and the item total, 8% tax and total are correct |
| **Resilience** | `performance_glitch_user` flow, proving waits are reliable |
| **End-to-end** | One full purchase journey from login to logout |

### 6.3 Coverage and exclusions

**Covered by automation:** login (valid, invalid, locked-out, blocked access, logout), sorting, add and remove cart items, complete purchase, checkout field validation, order totals, delayed-response handling, and the end-to-end journey.

**Documented but not automated:**

| Scenario | Reason |
|---|---|
| `SC-CAT-02` Product detail matches list | Read-only display with low business impact. Names and prices are already asserted in the cart and checkout, so it is checked manually |
| `SC-CHK-04` Cancel checkout | Simple navigation with no money or data impact. First candidate to automate with more time |
| `SC-CHK-05` Checkout with empty cart | Exploratory observation of how the application behaves. The result is recorded in `TEST_REPORT.md` |
| `SC-RES-02` `problem_user` | This user is built to misbehave, so outcomes are unstable by design. Explored, and defects documented as known issues |
| `SC-RES-03` `error_user` | As above |
| `SC-RES-04` `visual_user` | Layout differences are visual. Explored and documented |

**Not covered (out of scope):** see section 3.

## 7. Tool selection and trade-offs

**Chosen: Playwright with TypeScript** (open source, free, runs locally)

Playwright provides, in one package:
- Test runner (Playwright Test) with data-driven tests, fixtures, tags and grep filtering
- Web-first assertions that retry until the expected state is reached
- Auto-waiting: actions wait until an element is ready
- Isolated browser contexts per test, and saved sessions (storage state)
- Parallel execution, configurable retries and timeouts
- Failure evidence: screenshots, video, and trace viewer
- Reporters: HTML, list, JSON and JUnit
- `test.step()` for readable step-level reports
- API request support and network interception
- Chromium, Firefox and WebKit support, and TypeScript support
- A CI-ready setup, including GitHub Actions

| Tool | Assessment for this task |
|---|---|
| **Playwright (chosen)** | All of the above in one package, so setup is short and a reviewer can run it with two commands |
| **Selenium** | Mature, with a very wide ecosystem and language support. For this task it needs a separate runner, reporting library and explicit-wait handling, which adds setup. A strong choice where a Selenium framework is already in place |
| **Cypress** | Strong debugging experience, but more limited for multi-tab and multi-domain flows. Not needed for this scope |

The built-in Playwright HTML report is sufficient for the reporting needs of this scope.

## 8. Framework design

Full detail is in `docs/framework-design.md`.

### 8.1 Structure
- **Page Object Model:** one class per page (`LoginPage`, `InventoryPage`, `ProductDetailPage`, `CartPage`, `CheckoutInfoPage`, `CheckoutOverviewPage`, `CheckoutCompletePage`), plus a shared `HeaderComponent` for the cart badge, menu and logout
- **Page objects hold locators and actions only. Assertions stay in the tests**, so what is checked is visible in each test
- **Locators:** `data-test` attributes, the most stable option on this app
- **Waiting:** Playwright auto-waiting and web-first assertions, with no fixed sleeps. This avoids flaky tests, meaning tests that pass and fail intermittently without any change to the code or the application, usually because of timing, shared state or the environment

### 8.2 Fixtures and login
Playwright's built-in fixtures (`page`, `context`, `request`) are extended with custom, layered fixtures:

| Fixture | Provides |
|---|---|
| `authenticatedSession` | A logged-in browser. A setup step logs in once and saves the session cookies, which tests then reuse |
| `inventoryPage` | The products page, already logged in |
| `cartWithItems` | A cart holding chosen items, added through the page objects from the product data |
| `checkoutReady` | Checkout step one with items in the cart, ready for customer details |

How each group of tests starts:

| Tests | Starting state |
|---|---|
| Catalogue, cart and checkout modules | Reuse the saved session, already logged in |
| Authentication module | Logged out, since login is the subject |
| End-to-end journey | Logs in through the login page as its first step |
| `performance_glitch_user` (RES) | Logs in through the page as that user |

Each test runs in its own fresh browser context, so no logout is needed between tests. Logout is tested only in the scenario about logout. The saved session file is excluded from source control. During exploration I will confirm how the application stores the session. If saved sessions do not work cleanly, the fixture logs in through the login page instead.

### 8.3 Test data (`src/data/`)
- `users.ts`: usernames, the shared password and each persona
- `products.ts`: names, prices and `data-test` ids of the six items
- `customers.ts`: valid customer details and variants with a missing field
- `messages.ts`: expected error and confirmation texts

Tests pick data by name, and nothing is hard-coded in tests. The product data file is the **source of truth** for expected item names and prices, and expected totals are **calculated independently** from it and the 8% tax rate. Neither is read back from the screen, so a test cannot compare the application's value with itself.

### 8.4 Pre-run health check
A setup project runs before any test. If it fails, the dependent tests are skipped and the run reports one clear cause instead of many confusing failures:
1. The base URL is reachable (an HTTP request returns success)
2. The login page loads, with the username, password and login controls visible
3. `standard_user` can log in, and the session is saved for reuse

### 8.5 Organisation and execution
- **Folders:** `tests/modules/` (one spec file per module) and `tests/journeys/` (the end-to-end flow)
- **Tag:** one tag only, `@critical`, on the P1 flows
- **Running by scenario:** test titles start with the scenario ID, so `--grep SC-CHK-02` runs one scenario and `--grep @critical` runs the P1 flows
- **npm scripts:** `npm test` (everything), `npm run test:modules`, `npm run test:e2e`, `npm run test:critical`, `npm run report`
- **Parallel execution:** tests are independent, so they run in parallel (2 workers in CI). If parallel runs prove unstable, the suite falls back to serial, and the reason is documented
- **Configuration:** base URL, timeouts and reporters in `playwright.config.ts`, not in tests

### 8.6 Folder layout

```
saucedemo-e2e-playwright-ts/
├─ .github/workflows/e2e.yml
├─ docs/            test-plan, scenarios, test-cases, framework-design
├─ src/
│  ├─ pages/        one class per page
│  ├─ components/   HeaderComponent
│  ├─ fixtures/     layered fixtures
│  ├─ data/         users, products, customers, messages
│  └─ utils/        price and tax calculator
├─ tests/
│  ├─ setup/        health check and login setup
│  ├─ modules/      auth, catalogue, cart, checkout, resilience
│  └─ journeys/     purchase-journey.spec.ts
├─ playwright.config.ts
├─ package.json
├─ README.md
└─ TEST_REPORT.md
```

## 9. Test data summary

| Item | Value |
|---|---|
| Users | The six Sauce Demo users listed in section 5 |
| Password (public, shown on the login page) | `secret_sauce` |
| Invalid logins | Wrong password, unknown username, empty username, empty password |
| Checkout data | Valid first name, last name and postal code, plus variants with each field missing |
| Products | The six items in the default catalogue |

All data is public demo data. No real personal data is used.

## 10. Assertions and error handling

- **Assertions:** every test checks specific expected results (URL, visible text, element state, cart badge count, calculated totals), not just that a page loaded. Expected results at each step are in `docs/test-cases.md`, and the journey uses `test.step()` so the report shows each step.
- **Error messages:** exact error text is asserted for negative scenarios.
- **Network and page health:** during the journey, failed requests to the application's own origin and uncaught page errors are recorded and asserted to be none. Third-party requests are ignored.
- **Failure handling:** screenshot, video and trace are captured on failure and kept with the report.
- **Retries:** 1 in CI and 0 locally, so real failures are not hidden by repeated reruns.
- **Known defects:** behaviour that is a defect of a special user is recorded as a known issue, not as a framework failure.

## 11. Test reporting

- **Playwright HTML report:** per-test results, steps, screenshots, traces
- **`TEST_REPORT.md`:** summary of the executed run, with totals, pass or fail, defects and observations
- **CI run:** a GitHub Actions workflow runs the suite and uploads the report as an artifact

## 12. Entry and exit criteria

**Entry**
- Sauce Demo is reachable and the test users accept the shared password (checked automatically by the pre-run health check)
- Node.js (LTS) and npm are installed, and dependencies and the Chromium browser install cleanly
- Baseline behaviour is established by a one-time exploratory pass of the live application, so assertions encode confirmed behaviour: messages, prices, tax rate and sort orders
- Test data is defined (users, products, customers, messages)
- The GitHub repository exists and is accessible

**Exit**
- All automated P1 and P2 scenarios pass on two consecutive runs
- Every failure is classified as a defect, a known issue or a test fix
- The report is generated and committed, and the GitHub Actions run is green
- A clean clone follows the README and runs successfully
- The repository opens for someone who is not logged in
- All six documents are complete

## 13. Defect handling

Defects and observations found during exploration or automation are recorded in `TEST_REPORT.md` with: ID, summary, steps to reproduce, expected result, actual result, severity, and the user and browser used.

## 14. Schedule (6-hour time-box)

| Activity | Effort |
|---|---|
| Explore the app, write plan, scenarios and test cases | ~1.5 h |
| Framework setup, page objects, fixtures, data files | ~1.5 h |
| Write and stabilise the automated tests | ~1.5 h |
| Report, README, CI workflow, clean-clone check | ~1.5 h |

## 15. Assumptions

1. Sauce Demo's behaviour is stable and matches what is observed at the time of testing.
2. Expected results reflect the behaviour confirmed in the exploratory pass.
3. The site is reachable from the machine running the tests.
4. The test users and the shared password are public and intended for demo use.
5. The suite runs against Chromium.
6. The default catalogue (six products) and the 8% tax rate are as currently displayed.
7. Each test starts from a fresh browser context, so no state carries between tests.

## 16. Limitations

1. **UI-level checks only:** the application exposes no API or database, so there is no back-end validation.
2. **Special users:** `problem_user`, `error_user`, `visual_user` and `performance_glitch_user` behave unpredictably by design, so only the delayed-response flow is automated.
3. **External dependency:** results depend on the availability of the public site. The pre-run health check reports an outage clearly.

## 17. Future improvements (with more time)

- Cross-browser and mobile-viewport runs
- Accessibility checks
- Basic load test
- API-level checks and API-based test data setup, if an API becomes available
- Automation of the cancel-checkout and product-detail scenarios
- BDD layer (Given/When/Then feature files)
- Visual regression testing for `visual_user`
- Trend dashboards across runs
