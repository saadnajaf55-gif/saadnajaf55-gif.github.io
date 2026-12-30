import { expect, test } from '@playwright/test';
import { backend } from '../support/apps-script.js';
import { bookingHref } from '../../src/data/booking.js';

import { endpoint, mockEnquiries, submitLabel } from './enquiry-helper.js';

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
      await expect(page.locator('.booking-dialog')).toHaveCount(0);
      await expect(link).toBeFocused();
    }
  }
});

for (const colorScheme of ['light', 'dark']) {
  test(`meeting details are required and saved before WhatsApp opens in ${colorScheme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme });
    const app = backend();
    const submissions = await mockEnquiries(page, app.submit);
    await page.goto('/services/branding-design/london/');
    await page.getByRole('main').getByRole('link', { name: 'Book a consultation' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
    await dialog.locator('form').evaluate((form, url) => (form.dataset.enquiryUrl = url), endpoint);
    const send = dialog.getByRole('button', { name: submitLabel });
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
    const popup = page.waitForEvent('popup');
    await send.click();
    await expect(dialog.locator('[data-contact-status]')).toContainText('SK-');
    const chat = await popup;
    await expect(chat).toHaveURL(bookingHref);
    await chat.close();
    expect(submissions).toHaveLength(1);
    expect(submissions[0]).toMatchObject({
      name: 'Alex Khan',
      email: 'alex@example.com',
      phone: '+44 123 456 789',
      service: 'Branding & Design',
      message: expect.stringContaining('Preferred time to contact: Tomorrow at 3 pm GMT'),
    });
    expect(submissions[0].message).toContain('Interested in: Branding & Design in London');
    const draft = dialog.getByLabel('Your WhatsApp message');
    expect(app.rows).toHaveLength(2);
    expect(app.rows[1][7]).toBe(submissions[0].message);
    expect(app.rows[1][8]).toBe('SENT');
    expect(app.emails[0].body).toContain(submissions[0].message);
    await expect(draft).toHaveValue(new RegExp(app.rows[1][1]));
    await expect(dialog.getByRole('link', { name: 'Continue on WhatsApp' })).toHaveAttribute(
      'href',
      bookingHref,
    );
    await expect(dialog.getByRole('button', { name: 'Copy message' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  });
}

test('uncertain meeting saves preserve the request and retry the same ID', async ({ page }) => {
  const submissions = await mockEnquiries(page, (_, count) =>
    count === 1 ? null : { saved: true, reference: 'SK-1042' },
  );
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Book a meeting', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
  await dialog.locator('form').evaluate((form, url) => (form.dataset.enquiryUrl = url), endpoint);
  await dialog.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await dialog.getByLabel('Email').fill('alex@example.com');
  await dialog.getByLabel('Phone number').fill('+44 123 456 789');
  await dialog.getByLabel('Preferred time to contact').fill('3 pm GMT');
  const send = dialog.getByRole('button', { name: submitLabel });
  await send.click();
  await expect(dialog.locator('[data-contact-status]')).toContainText('couldn’t confirm');
  await expect(dialog.getByRole('button', { name: 'Confirm with Google' })).toBeVisible();
  expect(page.context().pages()).toHaveLength(1);
  await expect(dialog.getByLabel('Preferred time to contact')).toHaveValue('3 pm GMT');
  await page.evaluate(() => {
    window.open = () => null;
  });
  await send.click();
  await expect(dialog.locator('[data-contact-status]')).toContainText('SK-1042');
  await expect(dialog.getByRole('link', { name: 'Continue on WhatsApp' })).toBeVisible();
  expect(submissions).toHaveLength(2);
  expect(submissions[0].service).toBe('Not sure yet');
  expect(submissions[1]).toEqual(submissions[0]);
});
