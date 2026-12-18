import { expect, test } from '@playwright/test';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';
import { checkPerformance } from '../../scripts/quality.mjs';

test.skip(() => test.info().project.name === 'fixture', 'The fixture has no Contact page.');

async function prepareEnquiry(page) {
  await page
    .context()
    .route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp test destination' }));
  await page.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await page.getByLabel('Email', { exact: true }).fill('alex@example.com');
  await page.getByLabel('Phone number').fill('+44 123 456 789');
  await page.getByLabel('Service required').selectOption({ label: 'Branding & Design' });
  await page.getByLabel('Short message').fill('I would like to discuss a new brand.');
  const popup = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Send' }).click();
  await (await popup).close();
  await expect(page.getByLabel('Your WhatsApp message')).toBeVisible();
}

for (const [route, tagPrefix] of [
  ['/contact/', 'contact'],
  ['/', 'home'],
]) {
  for (const colorScheme of ['light', 'dark']) {
    test(
      `${route} contact validation and prepared draft are accessible in ${colorScheme}`,
      { tag: `@${tagPrefix}-accessibility` },
      async ({ page }, info) => {
        await page.setViewportSize({ width: 320, height: 850 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(route);
        await page.getByRole('button', { name: 'Send' }).click();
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
