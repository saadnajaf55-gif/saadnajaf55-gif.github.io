import { expect, test } from '@playwright/test';
import { bookingHref, whatsappBusinessNumber } from '../../src/data/booking.js';

test('the homepage finishes with a functional contact section and retains its single H1', async ({
  page,
}) => {
  await page
    .context()
    .route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp test destination' }));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your partner in business growth',
  );
  await expect(page.locator('main p[data-answer]')).toHaveCount(1);
  const section = page.getByRole('region', { name: 'Contact SK Visual Studio' });
  await expect(page.locator('main > :last-child')).toHaveAttribute('id', 'contact');
  const form = section.getByRole('form', { name: 'Tell us about your project' });
  await form.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await form.getByLabel('Email', { exact: true }).fill('alex@example.com');
  await form.getByLabel('Phone number').fill('+44 123 456 789');
  await form.getByLabel('Service required').selectOption({ label: 'Websites & Online Shops' });
  await form.getByLabel('Short message').fill('A homepage enquiry.');
  const popup = page.waitForEvent('popup');
  await form.getByRole('button', { name: 'Send' }).click();
  const chat = await popup;
  await chat.waitForLoadState();
  const url = new URL(chat.url());
  expect(url.pathname).toBe(`/${whatsappBusinessNumber}`);
  expect(url.searchParams.get('text')).toContain('A homepage enquiry.');
  await chat.close();
  await expect(page).toHaveURL('/');
});

test('the Contact page validates and prepares all five enquiry fields for WhatsApp', async ({
  page,
}) => {
  await page
    .context()
    .route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp test destination' }));
  await page.goto('/contact/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Contact SK Visual Studio');
  const form = page.getByRole('form', { name: 'Tell us about your project' });
  await expect(form.getByLabel('Name', { exact: true })).toHaveAttribute('autocomplete', 'name');
  await expect(form.getByLabel('Email', { exact: true })).toHaveAttribute('type', 'email');
  await expect(form.getByLabel('Phone number')).toHaveAttribute('type', 'tel');
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(form.getByLabel('Name', { exact: true })).toBeFocused();
  await form.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await page.keyboard.press('Tab');
  await expect(form.getByLabel('Email', { exact: true })).toBeFocused();
  await form.getByLabel('Email', { exact: true }).fill('invalid-email');
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(form.getByLabel('Email', { exact: true })).toBeFocused();
  await form.getByLabel('Email', { exact: true }).fill('alex@example.com');
  await form.getByLabel('Phone number').fill('+44 123 456 789');
  await form.getByLabel('Service required').selectOption({ label: 'Websites & Online Shops' });
  await form.getByLabel('Short message').fill('A website for my café.');
  const popup = page.waitForEvent('popup');
  await form.getByRole('button', { name: 'Send' }).focus();
  await page.keyboard.press('Enter');
  const chat = await popup;
  await chat.waitForLoadState();
  const draft = page.getByRole('textbox', { name: 'Your WhatsApp message' });
  await expect(draft).toBeVisible();
  await expect(draft).toHaveValue(
    /Name: Alex Khan\nEmail: alex@example.com\nPhone: \+44 123 456 789\nService required: Websites & Online Shops\n\nMessage:\nA website for my café\./,
  );
  const url = new URL(chat.url());
  expect(url.origin).toBe('https://wa.me');
  expect(url.pathname).toBe(`/${whatsappBusinessNumber}`);
  expect(url.searchParams.get('text')).toBe(await draft.inputValue());
  await chat.close();
  await expect(page.getByRole('link', { name: 'Open WhatsApp to send' })).toHaveAttribute(
    'href',
    url.href,
  );
  await expect(page.getByRole('link', { name: 'Open WhatsApp to send' })).toHaveAttribute(
    'target',
    '_blank',
  );
  await expect(page).toHaveURL('/contact/');
  await form.getByLabel('Short message').fill('Updated enquiry');
  await expect(draft).toBeHidden();
});

test('direct WhatsApp contact remains available without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/contact/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Contact SK Visual Studio');
  await expect(page.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute(
    'href',
    bookingHref,
  );
  await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
  await page.close();
});

for (const colorScheme of ['light', 'dark']) {
  test(`business details links stay readable and keyboard accessible in ${colorScheme} mode`, async ({
    page,
    browserName,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const tabNext = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    for (const path of ['/', '/contact/']) {
      await page.goto(path);
      const contact = page.getByRole('region', { name: 'Contact SK Visual Studio' });
      const links = [
        contact.getByRole('link', { name: /Call \+92/ }),
        contact.getByRole('link', { name: 'View SK Visual Studio on Google Maps' }),
        contact.getByRole('link', { name: 'Leave a Google review' }),
      ];
      for (const width of [320, 639, 640, 768, 1023, 1024, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        await expect(contact).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await contact.getByRole('link', { name: 'Chat on WhatsApp' }).focus();
        for (const link of links) {
          await page.keyboard.press(tabNext);
          await expect(link).toBeFocused();
          await expect(link).toHaveCSS('outline-style', 'solid');
          await expect(link).toBeInViewport();
          expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
        }
      }
    }
  });
}
