import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { InventoryPage } from './pages/inventory.page';

const user = process.env.SAUCE_USER ?? 'standard_user';
const password = process.env.SAUCE_PASSWORD;

// Must match the storageState path in playwright.config.ts.
const authFile = path.resolve(__dirname, '..', '.auth', `${user}.json`);

setup(`log in as ${user}`, async ({ page }) => {
  if (!password) {
    throw new Error(
      'SAUCE_PASSWORD is not set. Copy .env.example to .env (or set it in the CI environment).',
    );
  }

  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(user, password);

  // The product list must open; otherwise the session is not worth saving.
  const inventoryPage = new InventoryPage(page);
  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(inventoryPage.title).toHaveText('Products');
  await expect(inventoryPage.productCards).toHaveCount(6);

  await page.context().storageState({ path: authFile });
});
