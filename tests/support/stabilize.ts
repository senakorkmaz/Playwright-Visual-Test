import type { Page } from '@playwright/test';

/**
 * Generic preparation before a screenshot. Knows nothing about a specific page:
 * page readiness (which elements must be visible) is the Page Object's job.
 *
 * - Web fonts (DM Sans, DM Mono) have finished loading.
 * - Every <img> has loaded and decoded to a real image (not a broken one).
 * - The mouse is parked outside the viewport so no hover style remains.
 */
export async function stabilizeForScreenshot(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
  );
  await page.mouse.move(-1, -1);
}
