# saucedemo-e2e-playwright-ts

Automated end-to-end tests for [Sauce Demo](https://www.saucedemo.com/), built with Playwright and TypeScript. Prepared as a technical assessment by Padmaja Davuluri.

The tests cover login and access control, product sorting, the cart, checkout with order totals, a slow-response user, and one full purchase journey. They are chosen by risk: the flows that block a purchase or protect access come first.

## Requirements

- Node.js 18 or later (tested with Node 22)
- npm
- Internet access (the tests run against the public Sauce Demo site)

## Setup

```
npm install
npx playwright install chromium
```

## Run the tests

| Command | What it runs |
|---|---|
| `npm test` | Everything: health check, login, all module tests and the journey |
| `npm run test:critical` | Only the P1 tests tagged `@critical` (the fast gate used in CI) |
| `npm run test:modules` | The module tests (auth, catalogue, cart, checkout, resilience) |
| `npm run test:e2e` | The end-to-end purchase journey |
| `npm run typecheck` | TypeScript check, no tests |
| `npm run report` | Open the last HTML report |

To run one file: `npx playwright test tests/modules/cart.spec.ts`

Before the tests, a **health check** confirms Sauce Demo is reachable, then a **setup step** logs in once as `standard_user` and saves the session to `.auth/` (not committed). If either fails, the rest of the run is skipped, so one clear failure appears instead of many.

Failed tests keep a screenshot, a video and a trace in `test-results/`. The HTML report is in `playwright-report/`.

## Documents

| Document | Contents |
|---|---|
| [docs/test-plan.md](docs/test-plan.md) | Test approach, scope, risks, tool choice, assumptions and limitations |
| [docs/scenarios.md](docs/scenarios.md) | 19 scenarios by module, with priority and the decision to automate |
| [docs/test-cases.md](docs/test-cases.md) | 32 test cases with data, steps and expected results |
| [docs/framework-design.md](docs/framework-design.md) | Framework layers, patterns, folder structure and how to add a test |
| [TEST_REPORT.md](TEST_REPORT.md) | Results of the run, defects and observations |

## Project structure

```
src/
  components/   shared parts of the page (header)
  pages/        one class per page: locators and actions, no assertions
  fixtures/     test setup: page objects, saved session, loginAs()
  data/         users, products, customers, expected messages
  utils/        price and tax calculator (works in whole cents)
tests/
  setup/        health check and one-time login
  modules/      one spec file per application area
  journeys/     the end-to-end purchase
docs/           plan, scenarios, test cases, framework design
.github/workflows/e2e.yml   CI: type check, @critical gate, full suite, report upload
```

## How the tests are written

- Assertions are only in the tests. Page objects find and act, and never assert.
- Expected names, prices, texts and totals come from `src/data` and the calculator, never from values read back from the page.
- The same test runs over a list of inputs where it makes sense (invalid logins, sort options, missing fields), and each input shows as its own result.
- Every test has a header comment with its scenario ID, priority and what it checks. The scenario and test case IDs match the documents.
- No fixed sleeps. Playwright waits for the expected state.

## Assumptions and limitations

- Sauce Demo is a public demo site. The data and behaviour are assumed stable, and the tests depend on the live site being available.
- Tests run in Chromium only. Other browsers and mobile layouts are not covered.
- The `problem_user`, `error_user` and `visual_user` accounts were explored manually. Their observations are in `TEST_REPORT.md` and they have no automated tests.
- The cancel flow and the empty-cart checkout are documented but not automated. The empty-cart behaviour is recorded as a defect (DEF-01).
- Visual correctness (layout, images) is not checked by the automated tests.

See `docs/test-plan.md` for the full list.
