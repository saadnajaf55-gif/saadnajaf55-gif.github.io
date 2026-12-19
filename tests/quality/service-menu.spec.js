import { expect, test } from '@playwright/test';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';
import { checkPerformance } from '../../scripts/quality.mjs';

for (const [width, colorScheme] of [
  [320, 'light'],
  [320, 'dark'],
  [704, 'dark'],
  [1280, 'light'],
]) {
  test(
    `expanded service navigation is accessible at ${width}px in ${colorScheme}`,
    { tag: '@home-accessibility' },
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/');
      if (width < 704) await page.getByRole('button', { name: 'Menu', exact: true }).click();
      const toggle = page.getByRole('button', { name: 'Services submenu', exact: true });
      await toggle.focus();
      await page.keyboard.press('Enter');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#services-dropdown')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await checkAccessibility(page, info);
      await page.keyboard.press('Escape');
      await expect(toggle).toBeFocused();
      await expect(page.locator('#services-dropdown')).toBeHidden();
    },
  );
}

test(
  'expanding mobile service navigation meets interaction budgets',
  { tag: '@home-performance' },
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 850 });
    const metrics = await measurePage(page, '/', async (page) => {
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.getByRole('button', { name: 'Services submenu', exact: true }).click();
      await expect(page.locator('#services-dropdown')).toBeVisible();
    });
    checkPerformance(metrics);
  },
);

test(
  '/services/branding-design/ at 320px expanded FAQ is accessible',
  { tag: '@keyboard' },
  async ({ page }, info) => {
    test.skip(
      info.project.name === 'fixture',
      'The fixture contains service-navigation placeholders only.',
    );
    await page.setViewportSize({ width: 320, height: 850 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/services/branding-design/');
    const question = page
      .locator('summary')
      .filter({ hasText: 'Can you improve an existing brand?' });
    await question.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(/Share your current artwork/)).toBeVisible();
    await checkAccessibility(page, info);
  },
);
