# playwright-visual-smoke

Visual smoke tests with Playwright's built-in `toHaveScreenshot`, run against
[Swag Labs](https://www.saucedemo.com), the public test site Sauce Labs publishes for automation practice.

This is the demo project for the article *"Tests Passed But the Page Was Broken: Visual Testing With Playwright"* (link coming soon).
The idea: put visual testing in the right place, not everywhere. One screenshot of a page whose data
never changes is a fast smoke test that catches visual breakage dozens of functional assertions miss.

## What it checks

Six scenarios, all tagged `@smoke @visual`, each run on desktop (1280×720) and mobile (Pixel 7):

| # | Scenario | Assertion |
| --- | --- | --- |
| 1 | Site is up | "Products" title and 6 product cards are visible |
| 2 | Login page | Full-page screenshot (logged out) |
| 3 | Product list | Full-page screenshot, copyright line masked |
| 4 | Header | Element screenshot: menu, logo, cart |
| 5 | Product cards | Element screenshot of the product grid |
| 6 | Product detail | Full-page screenshot of "Sauce Labs Backpack", copyright line masked |

Baselines are produced with `standard_user`. Swag Labs also offers `visual_user`, which ships with
deliberate visual bugs (moved cart icon, wrong product image, misaligned names, overflowing button,
random prices). Running the same tests with `visual_user` turns them red without us breaking anything.

## Quick start (about 5 minutes)

You need **Node.js 22+** and **Docker**. Baselines are always compared inside the official Playwright
Docker image (`linux/amd64`), so the first run downloads that image once (about 1 GB).

```bash
git clone https://github.com/senakorkmaz/Playwright-Visual-Test.git
cd Playwright-Visual-Test
npm ci
cp .env.example .env
npm run test:docker
```

Expected result: `13 passed` (1 login setup + 6 scenarios × 2 viewports). Open the report with:

```bash
npm run report
```

> **Apple Silicon (M1–M4):** the image runs as `linux/amd64`, which needs Rosetta. Under QEMU emulation
> Chromium crashes on start (`SIGTRAP`).
> - Docker Desktop: *Settings → General → Use Rosetta for x86_64/amd64 emulation on Apple Silicon*.
> - Colima: start a VM with Rosetta, e.g. `colima start rosetta --vm-type vz --vz-rosetta`, then run
>   the scripts with `DOCKER_CONTEXT=colima-rosetta npm run test:docker`.

### Why Docker, even locally?

Screenshots differ across operating systems, mostly because of font rendering. Measured on this
project: run on macOS against the Docker baselines, **10 out of 10 screenshot tests fail** while the page
is perfectly fine (limit: 50 pixels):

| Test | Desktop | Mobile |
| --- | --- | --- |
| Login page | 3,996 px | 4,174 px |
| Product list, full page | 15,646 px | 18,379 px |
| Header | 689 px | 406 px |
| Product cards | 14,917 px | 17,973 px |
| Product detail | 2,760 px | 3,462 px |

So baselines are produced **and** compared in the same image, locally and in CI. `npm test` without
Docker is only useful while writing a new test, not for comparing screenshots.

## Commands

| Script | What it does |
| --- | --- |
| `npm run test:docker` | Runs all tests in the Playwright Docker image (`linux/amd64`). Use this one. |
| `npm run snapshots:update` | Same, with `SAUCE_USER=standard_user` and `--update-snapshots=changed`: rewrites baselines that changed or are missing. |
| `npm run demo:regression` | Runs the visual tests in Docker as `visual_user`. **Expected to fail**: the report shows the diffs. Never writes baselines. |
| `npm run report` | Opens the last HTML report. |
| `npm test` / `npm run test:visual` | Runs on the host without Docker (for writing tests only, see above). |

Extra Playwright arguments go after `--`, e.g. `npm run test:docker -- --repeat-each=5`.

## Regression demo

```bash
npm run demo:regression
npm run report
```

8 tests fail and 5 pass. Each failure shows **Expected / Actual / Diff** (plus side-by-side and slider views)
in the report. The login page stays green on purpose: `visual_user` does not change it.

## Updating baselines

Baselines live in `snapshots/<spec file>/<project>/<name>.png` and are committed. The file names carry
no platform and no user suffix: there is only one environment, and `visual_user` is compared against
the `standard_user` baselines.

1. Change the UI (or notice that the site intentionally changed).
2. Run `npm run snapshots:update`. Only `standard_user`, only in Docker.
3. Open the changed PNGs in the pull request and review them like code. Never run `--update-snapshots`
   blindly to make a red test green.

Rules the project follows: no retries, no loosening of the tolerance and no larger masks
to make a test pass; find the root cause of a flaky test instead.

## Using it against your own environment

Point the same tests at your own test environment with `BASE_URL` (and your own Page Objects and
credentials) in `.env`. Choose the page carefully:

- Its data comes from seed data that nobody edits by hand.
- It contains your shared components: header, menu, table, form elements, buttons, footer.
- It has few dynamic areas (clocks, counters, random banners), or they can be masked.

Scenarios 3, 5 and 6 depend on product data. That is fine on Swag Labs, where products and prices never
change, but on a real store they would fail without any bug. Keep that kind of scenario for pages
with fixed seed data.

## CI

`.github/workflows/visual-smoke.yml` runs on pushes and pull requests to `main`, inside the same
Docker image, and uploads `playwright-report/` and `test-results/` as an artifact.

- Add a repository secret `SAUCE_PASSWORD` with the public demo password shown on the Swag Labs login
  page (*Settings → Secrets and variables → Actions*).
- *Actions → Visual smoke → Run workflow* lets you choose `visual_user` to see the demo fail in CI and
  download the report.
- CI never updates baselines.

## Project structure

```text
playwright-visual-smoke/
├── tests/
│   ├── auth.setup.ts             # logs in as SAUCE_USER, saves the session to .auth/<user>.json
│   ├── visual/
│   │   └── swag-labs.smoke.spec.ts
│   ├── pages/                    # Page Objects: locators and navigation, no assertions
│   │   ├── login.page.ts
│   │   ├── inventory.page.ts
│   │   └── product.page.ts
│   └── support/
│       ├── fixtures.ts           # loginPage, inventoryPage, productPage: opened, stabilized, ready
│       ├── stabilize.ts          # fonts loaded, images loaded, mouse parked
│       └── screenshot.css        # hides scrollbars, resets transitions during screenshots
├── snapshots/                    # committed baselines (standard_user, Docker)
├── .github/workflows/visual-smoke.yml
├── .env.example                  # BASE_URL, SAUCE_USER, SAUCE_PASSWORD
└── playwright.config.ts
```

Spec files contain only scenarios and assertions. Login, waiting, URLs and mask lists live in the setup
project, fixtures and Page Objects.

## Good to know

- **The target site is not ours.** If Sauce Labs changes Swag Labs, the baselines break. Open the site
  first: if it really changed, update the baselines; if it did not, the problem is in the test. In a
  real project, own your test environment and its data.
- The Docker image tag (`v1.65.1-noble`) and `@playwright/test` (pinned to exactly `1.65.1`) must always
  match. Update both together.
- The copyright line in the footer contains the year, so it is masked; otherwise every baseline would
  break on January 1st.

## License

[MIT](LICENSE)
