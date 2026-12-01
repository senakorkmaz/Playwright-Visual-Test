import type { Locator, Page } from '@playwright/test';

/** Whole-text match; product names contain regex characters such as "(" and ".". */
const exactText = (text: string): RegExp =>
  new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

export class InventoryPage {
  readonly header: Locator;
  readonly title: Locator;
  readonly productList: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly footerCopy: Locator;

  constructor(readonly page: Page) {
    this.header = page.getByTestId('header-container');
    this.title = page.getByTestId('title');
    this.productList = page.getByTestId('inventory-list');
    this.productCards = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.footerCopy = page.getByTestId('footer-copy');
  }

  /** Opens the product list and waits until every product card is rendered. */
  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded(): Promise<void> {
    // The list is rendered client-side in one go; the last card being visible
    // means all cards are in the DOM.
    await this.productList.waitFor();
    await this.productCards.last().waitFor();
  }

  /** Clicks the product title in the list. The caller waits for the detail page. */
  async openProduct(name: string): Promise<void> {
    await this.productNames.filter({ hasText: exactText(name) }).click();
  }

  /** Regions whose content changes without a code change (the copyright year). */
  dynamicRegions(): Locator[] {
    return [this.footerCopy];
  }
}
