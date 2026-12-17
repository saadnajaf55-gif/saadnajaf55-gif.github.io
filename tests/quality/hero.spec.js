import { expect, test } from '@playwright/test';
import { checkPerformance } from '../../scripts/quality.mjs';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';

test.skip(
  () => test.info().project.name === 'fixture',
  'The fixture uses its own homepage content.',
);

for (const [width, colorScheme] of [
  [320, 'dark'],
  [900, 'light'],
  [1280, 'dark'],
]) {
  test(
    `alternate creatives pass axe at ${width}px in ${colorScheme}`,
    { tag: '@home-accessibility' },
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/');
      for (const format of ['Graphic', 'Website', 'Video']) {
        await page.getByRole('button', { name: format, exact: true }).click();
        await checkAccessibility(page, info);
      }
    },
  );
}

test(
  'selecting the video meets the mobile interaction and payload budgets',
  { tag: '@home-performance' },
  async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 850 });
    const metrics = await measurePage(page, '/', async (page) => {
      await page.getByRole('button', { name: 'Video', exact: true }).click();
      await expect(page.locator('[data-format="video"]')).toBeVisible();
      await expect
        .poll(() => page.locator('video').evaluate((video) => video.currentTime))
        .toBeGreaterThan(0);
    });
    await info.attach('hero-performance', {
      body: JSON.stringify(metrics),
      contentType: 'application/json',
    });
    checkPerformance(metrics);
  },
);
