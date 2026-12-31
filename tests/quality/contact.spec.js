import { expect, test } from '@playwright/test';
import { mockEnquiries, fillEnquiry, submitLabel } from '../browser/enquiry-helper.js';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';
import { checkPerformance } from '../../scripts/quality.mjs';

test.skip(() => test.info().project.name === 'fixture', 'The fixture has no Contact page.');

for (const colorScheme of ['light', 'dark']) {
  test(`package enquiry and progress overlay are accessible in ${colorScheme}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    let release;
    const response = new Promise((resolve) => {
      release = resolve;
    });
    await mockEnquiries(page, () => response);
    await page.goto('/packages/#all-in-one-elite');
    await page.locator('[data-package-cta=all-in-one-elite]').click();
    await checkAccessibility(page, info);
    const form = await fillEnquiry(page);
    await form.getByRole('button', { name: submitLabel }).click();
    const progress = page.getByRole('dialog', { name: 'Sending your enquiry' });
    await expect(progress).toBeVisible();
    await expect(progress.locator('[aria-hidden]')).toHaveCSS('animation-name', 'none');
    await checkAccessibility(page, info);
    release({ saved: true, reference: 'SK-1042' });
    const result = page.getByRole('dialog', { name: 'Enquiry received' });
    await expect(result).toBeVisible();
    await checkAccessibility(page, info);
    expect(await result.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

async function prepareEnquiry(page) {
  await mockEnquiries(page);
  await fillEnquiry(page);
  await page.getByRole('button', { name: submitLabel }).click();
  await expect(page.getByRole('dialog', { name: 'Enquiry received' })).toBeVisible();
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
