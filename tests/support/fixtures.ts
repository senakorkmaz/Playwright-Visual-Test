import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { ProductPage } from '../pages/product.page';
import { stabilizeForScreenshot } from './stabilize';

type Options = {
  /** Product opened by the productPage fixture. Override with test.use({ productName }). */
  productName: string;
};

type Pages = {
  /** Login page, opened and stabilized. Use with an empty storageState. */
  loginPage: LoginPage;
  /** Product list, opened with all cards rendered and stabilized. */
  inventoryPage: InventoryPage;
  /** Product detail, opened by clicking the product in the list, stabilized. */
  productPage: ProductPage;
};

export const test = base.extend<Options & Pages>({
  productName: ['Sauce Labs Backpack', { option: true }],

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await stabilizeForScreenshot(page);
    await use(loginPage);
  },

  inventoryPage: async ({ page }, use) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.open();
    await stabilizeForScreenshot(page);
    await use(inventoryPage);
  },

  productPage: async ({ page, productName }, use) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.open();
    await inventoryPage.openProduct(productName);

    const productPage = new ProductPage(page);
    await productPage.waitUntilLoaded();
    await stabilizeForScreenshot(page);
    await use(productPage);
  },
});

export { expect };
