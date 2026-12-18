import { expect, test } from '@playwright/test';
import { checkPerformance } from '../../scripts/quality.mjs';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';

test.skip(() => test.info().project.name === 'fixture', 'The fixture has no Packages page.');

for (const [width, colorScheme] of [
  [320, 'light'],
  [320, 'dark'],
  [850, 'dark'],
]) {
  test(
    `package categories, comparison and expanded FAQ pass axe at ${width}px in ${colorScheme}`,
    { tag: '@packages-accessibility' },
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/packages/');
      for (const link of await page
        .getByRole('navigation', { name: 'Package categories' })
        .getByRole('link')
        .all()) {
        await link.click();
        await checkAccessibility(page, info);
      }
      await page.getByText('Can I cancel anytime?', { exact: true }).click();
      await checkAccessibility(page, info);
    },
  );
}

test(
  'switching pricing categories meets mobile interaction budgets',
  { tag: '@packages-performance' },
  async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 850 });
    const metrics = await measurePage(page, '/packages/', async (page) => {
      await page
        .getByRole('navigation', { name: 'Package categories' })
        .getByRole('link', { name: 'Web Development' })
        .click();
      await expect(page.locator('#web-development')).toBeVisible();
    });
    await info.attach('packages-performance', {
      body: JSON.stringify(metrics),
      contentType: 'application/json',
    });
    checkPerformance(metrics);
  },
);
