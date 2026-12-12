import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('RealEstate accessibility verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('article.property-card').first()).toBeVisible({ timeout: 30000 });
  });

  test('WCAG 2.1 A/AA accessibility scan', async ({ page }) => {
    const accessibilityScan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(accessibilityScan.violations, JSON.stringify(accessibilityScan.violations, null, 2)).toEqual([]);
  });

  test('Keyboard navigation follows the expected tab order', async ({ page }) => {
    const sponsorLink = page.locator('aside[aria-label="Sponsored business"] a');
    const minimumPrice = page.locator('#minPrice');
    const propertyType = page.locator('#propertyType');
    const favoriteButton = page.locator('article.property-card button.favorite-button').first();

    await expect(sponsorLink).toBeVisible();
    await sponsorLink.focus();
    await expect(sponsorLink).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(minimumPrice).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(propertyType).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(favoriteButton).toBeFocused();
  });
});

  test('Broken property images display the fallback image', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('article.property-card').first()).toBeVisible({ timeout: 30000 });
    const image = page.locator('article.property-card img.property-image').first();
    await expect(image).toBeVisible();
    await image.evaluate((element) => {
      (element as HTMLImageElement).src = '/chaos-drill-missing-image.jpg';
    });
    await expect(image).toHaveAttribute('src', /^data:image\/svg\+xml/);
    await expect(image).toBeVisible();
  });
