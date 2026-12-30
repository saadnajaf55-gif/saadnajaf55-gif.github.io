import { expect, test } from '@playwright/test';
import { simulatedMeasurement, consent, settings } from '../browser/measurement-helper.js';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';
import { checkPerformance } from '../../scripts/quality.mjs';

test.skip(
  () => test.info().project.name === 'fixture',
  'Consent tested on the production site build',
);
for (const width of [320, 768, 1280])
  for (const colorScheme of ['light', 'dark']) {
    test(
      'cookie choices at ' + width + ' in ' + colorScheme,
      { tag: '@home-accessibility' },
      async ({ page }, info) => {
        await page.setViewportSize({ width, height: 720 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await simulatedMeasurement(page);
        await page.goto('/');
        const dialog = consent(page);
        await expect(dialog).toBeVisible();
        await checkAccessibility(page, info);
        await dialog.getByRole('button', { name: 'Manage preferences' }).focus();
        await page.keyboard.press('Enter');
        await expect(dialog.getByRole('checkbox', { name: 'Analytics' })).toBeFocused();
        await page.keyboard.press('Space');
        await checkAccessibility(page, info);
        expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
        await page.keyboard.press('Escape');
        await settings(page).focus();
        await page.keyboard.press('Enter');
        await expect(dialog).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(settings(page)).toBeFocused();
      },
    );
  }
test('consent interaction budgets', { tag: '@home-performance' }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await simulatedMeasurement(page);
  checkPerformance(
    await measurePage(page, '/', async () => {
      await consent(page).getByRole('button', { name: 'Accept all' }).click();
      await expect(consent(page)).toBeHidden();
    }),
  );
});
