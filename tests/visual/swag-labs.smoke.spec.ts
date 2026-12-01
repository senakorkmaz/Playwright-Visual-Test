import { test, expect } from '../support/fixtures';

test.describe('Swag Labs visual smoke', { tag: ['@smoke', '@visual'] }, () => {
  test('1. site is up: product list shows 6 products', async ({ inventoryPage }) => {
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.productCards).toHaveCount(6);
  });

  test.describe('logged out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('2. login page', async ({ loginPage, page }) => {
      await expect(page).toHaveScreenshot('login.png', { fullPage: true });
    });
  });

  test('3. product list, full page', async ({ inventoryPage, page }) => {
    await expect(page).toHaveScreenshot('inventory-full.png', {
      fullPage: true,
      mask: inventoryPage.dynamicRegions(),
    });
  });

  test('4. header', async ({ inventoryPage }) => {
    await expect(inventoryPage.header).toHaveScreenshot('header.png');
  });

  test('5. product cards', async ({ inventoryPage }) => {
    await expect(inventoryPage.productList).toHaveScreenshot('product-list.png');
  });

  test('6. product detail: Sauce Labs Backpack', async ({ productPage, page }) => {
    await expect(page).toHaveScreenshot('product-backpack.png', {
      fullPage: true,
      mask: productPage.dynamicRegions(),
    });
  });
});
