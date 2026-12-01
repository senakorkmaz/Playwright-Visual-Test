import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

// Defaults are only the public Swag Labs demo values. The password has no default:
// it must come from .env or the CI environment (see .env.example).
const baseURL = process.env.BASE_URL ?? 'https://www.saucedemo.com';
const sauceUser = process.env.SAUCE_USER ?? 'standard_user';

// Session file written by tests/auth.setup.ts for the current SAUCE_USER.
const storageState = path.resolve(__dirname, '.auth', `${sauceUser}.json`);

export default defineConfig({
  testDir: './tests',

  // Baselines are always produced in the same Docker image (linux/amd64), so the
  // path carries no {platform} suffix. It carries no user name either: visual_user
  // is compared against the baselines produced by standard_user.
  snapshotDir: './snapshots',
  snapshotPathTemplate: '{snapshotDir}/{testFileName}/{projectName}/{arg}{ext}',

  // A retry would hide a flaky visual test; flaky tests get fixed instead.
  retries: 0,

  reporter: [['list'], ['html', { open: 'never' }]],

  expect: {
    // The site comes from the internet, so assertions (including toHaveScreenshot)
    // get a little more time than the 5s default.
    timeout: 10_000,
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      threshold: 0.2,
      maxDiffPixels: 50,
      stylePath: './tests/support/screenshot.css',
    },
  },

  use: {
    baseURL,
    testIdAttribute: 'data-test',
    locale: 'en-US',
    timezoneId: 'Europe/Istanbul',
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'desktop-chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        storageState,
      },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
        storageState,
      },
      dependencies: ['setup'],
    },
  ],
});
