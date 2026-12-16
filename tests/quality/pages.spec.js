import { readdirSync } from 'node:fs';
import { sep } from 'node:path';
import { expect, test } from '@playwright/test';
import { checkAccessibility } from './accessibility.js';
import { checkPerformance } from '../../scripts/quality.mjs';
import { measurePage } from './measure.js';

const routes = readdirSync('dist', { recursive: true })
  .filter((file) => file.endsWith('.html'))
  .map(
    (file) =>
      '/' +
      file
        .split(sep)
        .join('/')
        .replace(/(^|\/)index\.html$/, '$1'),
  );
if (!routes.includes('/')) throw new Error('Build the site before testing quality');

const sizes = [
  { width: 320, height: 720 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];

for (const route of routes) {
  for (const viewport of sizes) {
    test.describe(`${route} at ${viewport.width}px`, () => {
      test.use({ viewport });

      for (const colorScheme of ['light', 'dark']) {
        test(`accessibility and reflow in ${colorScheme} mode`, async ({ page }, info) => {
          await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
          await page.goto(route);
          await page.evaluate(() => document.fonts.ready);
          await checkAccessibility(page, info);
          const toggle = page.getByRole('button', { name: 'Menu', exact: true });
          if (await toggle.isVisible()) {
            await toggle.click();
            await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
            await checkAccessibility(page, info);
          }
          const overflow = () =>
            page.evaluate(
              () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            );
          expect(await overflow()).toBeLessThanOrEqual(0);
          await page.addStyleTag({
            content: `
            * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
            p { margin-bottom: 2em !important; }
          `,
          });
          expect(
            await overflow(),
            'Text spacing must not cause horizontal scrolling',
          ).toBeLessThanOrEqual(0);
        });
      }

      test('keyboard navigation and reduced motion', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
        await page.goto(route);
        const button = page.getByRole('button', { name: 'Dark mode', exact: true });
        const main = page.getByRole('main');
        await page.keyboard.press('Tab');
        if (await page.locator('main:not(:empty)').count()) {
          const skip = page.getByRole('link', { name: 'Skip to content' });
          await expect(skip).toBeFocused();
          await expect(skip).toBeInViewport();
          await page.keyboard.press('Enter');
          await expect(main).toBeFocused();
          await page.keyboard.press('Shift+Tab');
        } else {
          await expect(page.getByRole('link', { name: 'SK Visual Studio' })).toBeFocused();
          const links = page.getByRole('navigation', { name: 'Main' }).getByRole('link');
          const count = await links.count();
          if (count) {
            for (const link of await links.all()) {
              await page.keyboard.press('Tab');
              await expect(link).toBeFocused();
            }
          } else {
            await page.keyboard.press('Tab');
            await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
          }
          await page.keyboard.press('Tab');
        }
        await expect(button).toBeFocused();
        await expect(button).toBeInViewport();
        await expect(button).toHaveCSS('outline-style', 'solid');
        await expect(button).toHaveCSS('transition-duration', '0s');
      });

      test('loading, layout stability and responsiveness', async ({ page }, info) => {
        const measurements = await measurePage(page, route);
        console.log(route, viewport.width, JSON.stringify(measurements));
        await info.attach('performance', {
          body: JSON.stringify(measurements, null, 2),
          contentType: 'application/json',
        });
        checkPerformance(measurements);
      });
    });
  }
}

test('opening mobile navigation stays within the interaction budget', async ({ page }) => {
  await page.setViewportSize(sizes[0]);
  const metrics = await measurePage(page, '/', async (page) => {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  });
  checkPerformance(metrics);
});
