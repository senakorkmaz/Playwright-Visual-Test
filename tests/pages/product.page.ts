import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly backButton: Locator;
  readonly details: Locator;
  readonly image: Locator;
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly footerCopy: Locator;

  constructor(readonly page: Page) {
    this.backButton = page.getByTestId('back-to-products');
    this.details = page.getByTestId('inventory-item');
    this.image = this.details.getByRole('img');
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.footerCopy = page.getByTestId('footer-copy');
  }

  /**
   * The detail page is rendered client-side: the URL changes before the product
   * list leaves the DOM, so waiting for the URL alone is not enough.
   */
  async waitUntilLoaded(): Promise<void> {
    await this.page.waitForURL(/\/inventory-item\.html\?id=\d+$/);
    await this.backButton.waitFor();
    await this.page.getByTestId('inventory-list').waitFor({ state: 'detached' });
    await this.details.waitFor();
  }

  /** Regions whose content changes without a code change (the copyright year). */
  dynamicRegions(): Locator[] {
    return [this.footerCopy];
  }
}
