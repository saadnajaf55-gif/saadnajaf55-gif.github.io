import { expect, test } from '@playwright/test';
import { mockEnquiries, fillEnquiry, submitLabel } from '../browser/enquiry-helper.js';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';
import { checkPerformance } from '../../scripts/quality.mjs';

test.skip(() => test.info().project.name === 'fixture', 'The fixture has no Contact page.');

async function prepareEnquiry(page) {
  await mockEnquiries(page);
  await fillEnquiry(page);
  const popup = page.waitForEvent('popup');
  await page.getByRole('button', { name: submitLabel }).click();
  await (await popup).close();
  await expect(page.getByLabel('Your WhatsApp message')).toBeVisible();
}

for (const [route, tagPrefix] of [
  ['/contact/', 'contact'],
  ['/', 'home'],
  ['/services/branding-design/perth/', 'service-hero'],
  ['/services/', 'services'],
]) {
  for (const colorScheme of ['light', 'dark']) {
    test(
      `${route} contact validation and prepared draft are accessible in ${colorScheme}`,
      { tag: `@${tagPrefix}-accessibility` },
      async ({ page }, info) => {
        await page.setViewportSize({ width: 320, height: 850 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(route);
        await page.getByRole('button', { name: submitLabel }).click();
        await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
        await checkAccessibility(page, info);
        await prepareEnquiry(page);
        await checkAccessibility(page, info);
      },
    );
  }

  test(
    `${route} preparing the WhatsApp enquiry meets mobile interaction budgets`,
    { tag: `@${tagPrefix}-performance` },
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 850 });
      checkPerformance(await measurePage(page, route, prepareEnquiry));
    },
  );
}
