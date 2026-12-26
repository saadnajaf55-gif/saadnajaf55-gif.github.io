import { expect, test } from '@playwright/test';
import { bookingHref } from '../../src/data/booking.js';

const targets = [
  ['/', 'main', 'Book a meeting', 1],
  ['/services/london/', 'main', 'Book a meeting', 1],
  ['/services/branding-design/london/', 'main', 'Book a consultation', 2],
  ['/services/branding-design/', 'main', 'Book a consultation', 2],
  ['/packages/', 'main', 'Book a meeting on WhatsApp', 1],
  ['/blog/choose-brand-colours/', 'main', 'Book a consultation', 1],
  ['/contact/', 'footer', 'Book a meeting on WhatsApp', 1],
];

test('every meeting and consultation action opens the same dialog and restores keyboard focus', async ({
  page,
}) => {
  await page
    .context()
    .route('https://wa.me/**', (route) => route.fulfill({ body: 'Test destination' }));
  for (const [route, scope, name, count] of targets) {
    await page.goto(route);
    const links = page.locator(scope).getByRole('link', { name, exact: true });
    await expect(links).toHaveCount(count);
    for (const link of await links.all()) {
      await link.focus();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByLabel('Name', { exact: true })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(link).toBeFocused();
    }
  }
});

for (const colorScheme of ['light', 'dark']) {
  test(`meeting details are required and prepare a copyable message in ${colorScheme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme });
    await page
      .context()
      .route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp draft test' }));
    await page.goto('/services/branding-design/london/');
    await page.getByRole('main').getByRole('link', { name: 'Book a consultation' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
    const send = dialog.getByRole('button', { name: 'Prepare message' });
    const name = dialog.getByLabel('Name', { exact: true });
    const email = dialog.getByLabel('Email', { exact: true });
    const phone = dialog.getByLabel('Phone number');
    const time = dialog.getByLabel('Preferred time to contact');
    for (const field of [name, email, phone, time])
      await expect(field).toHaveAttribute('required', '');
    await send.click();
    await expect(name).toBeFocused();
    await name.fill('Alex Khan');
    await email.fill('invalid');
    await send.click();
    await expect(email).toBeFocused();
    await email.fill('alex@example.com');
    await phone.fill('abc123');
    await time.fill('Tomorrow at 3 pm GMT');
    await send.click();
    await expect(phone).toBeFocused();
    await phone.fill('+44 123 456 789');
    await time.fill('  ');
    await send.click();
    await expect(time).toBeFocused();
    await time.fill('Tomorrow at 3 pm GMT');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await send.click();
    const draft = dialog.getByLabel('Your WhatsApp message');
    await expect(draft).toHaveValue(
      /Name: Alex Khan.*Email: alex@example.com.*Phone: .*Preferred time to contact: Tomorrow at 3 pm GMT.*Branding & Design in London/s,
    );
    await expect(dialog.getByRole('link', { name: 'Open WhatsApp to send' })).toHaveAttribute(
      'href',
      bookingHref,
    );
    await expect(dialog.getByRole('button', { name: 'Copy message' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  });
}
