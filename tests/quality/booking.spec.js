import { expect, test } from '@playwright/test';
import { endpoint, mockEnquiries, submitLabel } from '../browser/enquiry-helper.js';
import { checkAccessibility } from './accessibility.js';
import { checkPerformance } from '../../scripts/quality.mjs';
import { measurePage } from './measure.js';

test.skip(() => test.info().project.name === 'fixture', 'The fixture has no homepage booking CTA.');

for (const colorScheme of ['light', 'dark']) {
  test(
    `booking dialog and validation are accessible in ${colorScheme}`,
    { tag: '@home-accessibility' },
    async ({ page }, info) => {
      await page.setViewportSize({ width: 320, height: 720 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/');
      await page
        .getByRole('main')
        .getByRole('link', { name: 'Book a meeting', exact: true })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
      await expect(dialog).toBeVisible();
      await checkAccessibility(page, info);
      await dialog.getByRole('button', { name: submitLabel }).click();
      await expect(dialog.getByLabel('Name', { exact: true })).toBeFocused();
      await checkAccessibility(page, info);
      await mockEnquiries(page, (_, count) =>
        count === 1 ? null : { saved: true, reference: 'SK-1042' },
      );
      await dialog
        .locator('form')
        .evaluate((form, url) => (form.dataset.enquiryUrl = url), endpoint);
      await dialog.getByLabel('Name', { exact: true }).fill('Alex Khan');
      await dialog.getByLabel('Email').fill('alex@example.com');
      await dialog.getByLabel('Phone number').fill('+44 123 456 789');
      await dialog.getByLabel('Preferred time to contact').fill('3 pm GMT');
      await dialog.getByRole('button', { name: submitLabel }).click();
      await expect(dialog.getByRole('button', { name: 'Confirm with Google' })).toBeVisible();
      await checkAccessibility(page, info);
      await dialog.getByRole('button', { name: submitLabel }).click();
      await expect(dialog.getByRole('link', { name: 'Continue on WhatsApp' })).toBeVisible();
      await checkAccessibility(page, info);
      await dialog.getByRole('button', { name: 'Close' }).click();
      await expect(dialog).toBeHidden();
    },
  );
}

test(
  'submitting the shared meeting dialog meets interaction budgets',
  { tag: '@home-performance' },
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 850 });
    checkPerformance(
      await measurePage(page, '/', async (page) => {
        await page
          .getByRole('main')
          .getByRole('link', { name: 'Book a meeting', exact: true })
          .click();
        const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
        await mockEnquiries(page);
        await dialog
          .locator('form')
          .evaluate((form, url) => (form.dataset.enquiryUrl = url), endpoint);
        await dialog.getByLabel('Name', { exact: true }).fill('Alex Khan');
        await dialog.getByLabel('Email').fill('alex@example.com');
        await dialog.getByLabel('Phone number').fill('+44 123 456 789');
        await dialog.getByLabel('Preferred time to contact').fill('3 pm GMT');
        await dialog.getByRole('button', { name: submitLabel }).click();
        await expect(dialog.getByRole('link', { name: 'Continue on WhatsApp' })).toBeVisible();
      }),
    );
  },
);
