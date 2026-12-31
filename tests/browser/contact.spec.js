import { expect, test } from '@playwright/test';
import { bookingHref } from '../../src/data/booking.js';
import { createServer } from 'node:http';
import { backend } from '../support/apps-script.js';
import { endpoint, mockEnquiries, fillEnquiry, submitLabel } from './enquiry-helper.js';

test('the homepage blocks interaction while saving and opens WhatsApp only on request', async ({
  page,
}) => {
  let release;
  const waiting = new Promise((resolve) => {
    release = resolve;
  });
  const submissions = await mockEnquiries(page, async () => {
    await waiting;
    return { saved: true, reference: 'SK-1042' };
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your partner in business growth',
  );
  await expect(page.locator('main p[data-answer]')).toHaveCount(1);
  await expect(page.locator('main > :last-child')).toHaveAttribute('id', 'contact');
  const form = await fillEnquiry(page);
  await expect(form).toContainText(/optional/i);
  const send = form.getByRole('button', { name: submitLabel });
  await send.focus();
  await page.keyboard.press('Enter');
  await expect(send).toBeDisabled();
  const progress = page.getByRole('dialog', { name: 'Sending your enquiry' });
  await expect(progress).toBeVisible();
  expect(await progress.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
  await page.keyboard.press('Escape');
  await expect(progress).toBeVisible();
  await expect(form.locator('[data-contact-status]')).toContainText('Sending');
  await form.evaluate((el) => el.requestSubmit());
  await expect.poll(() => submissions.length).toBe(1);
  expect(submissions[0]).toMatchObject({
    name: 'Alex Khan',
    email: 'alex@example.com',
    phone: '+44 123 456 789',
    service: 'Websites & Online Shops',
    message: 'A website for my café.',
  });
  expect(page.context().pages()).toHaveLength(1);
  release();
  const result = page.getByRole('dialog', { name: 'Enquiry received' });
  await expect(result).toBeVisible();
  await expect(progress).toBeHidden();
  await expect(result).toContainText('SK-1042');
  await expect(result).toContainText('quick response');
  expect(page.context().pages()).toHaveLength(1);
  const link = result.getByRole('link', { name: 'Continue on WhatsApp' });
  const draft = 'Hi SK Visual Studio! I’ve submitted an enquiry. My reference is SK-1042.';
  await expect(result.getByLabel('Your WhatsApp message')).toHaveValue(draft);
  const href = 'https://wa.me/447884594929?text=' + encodeURIComponent(draft);
  await expect(link).toHaveAttribute('href', href);
  const popup = page.waitForEvent('popup');
  await link.click();
  const chat = await popup;
  await expect(chat).toHaveURL(href);
  await chat.close();
  await result.getByRole('button', { name: 'Close' }).click();
  await expect(result).toBeHidden();
  await expect(form.locator('[data-contact-status]')).toBeFocused();
  await expect(page).toHaveURL('/');
});

test('the Contact page preserves input after uncertainty and retries with the same ID', async ({
  page,
}) => {
  const submissions = await mockEnquiries(page, (_, count) =>
    count === 1 ? null : { saved: true, reference: 'SK-1042' },
  );
  await page.addInitScript(() => {
    window.open = () => null;
  });
  await page.goto('/contact/');
  const form = page.locator('[data-contact-form]');
  const send = form.getByRole('button', { name: submitLabel });
  await send.click();
  await expect(form.getByLabel('Name', { exact: true })).toBeFocused();
  await form.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await page.keyboard.press('Tab');
  await expect(form.getByLabel('Email', { exact: true })).toBeFocused();
  await form.getByLabel('Email', { exact: true }).fill('invalid-email');
  await send.click();
  await expect(form.getByLabel('Email', { exact: true })).toBeFocused();
  await fillEnquiry(page);
  await send.click();
  await expect(form.locator('[data-contact-status]')).toContainText('couldn’t confirm');
  await expect(form.locator('[data-enquiry-progress]')).toBeHidden();
  await expect(form.getByLabel('Short message')).toHaveValue('A website for my café.');
  await expect(form.getByRole('link', { name: 'Chat directly on WhatsApp' })).toHaveAttribute(
    'href',
    bookingHref,
  );
  await expect(form.getByRole('link', { name: 'Continue on WhatsApp' })).toBeHidden();
  expect(page.context().pages()).toHaveLength(1);
  await send.click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(submissions[0].submissionId).toBeTruthy();
  expect(submissions[1]).toEqual(submissions[0]);
  await expect(form.getByRole('link', { name: 'Continue on WhatsApp' })).toBeVisible();
  await form.getByRole('button', { name: 'Copy message' }).click();
  await expect(form.getByRole('status').last()).toContainText(/copied|select/i);
});

test('the hosted confirmation retries the original POST without claiming receipt locally', async ({
  page,
}) => {
  const submissions = await mockEnquiries(page, (_, count) =>
    count === 1 ? null : { saved: true, reference: 'SK-1042' },
  );
  await page.goto('/contact/');
  const form = await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  const popup = page.waitForEvent('popup');
  await form.getByRole('button', { name: 'Confirm with Google' }).click();
  const tab = await popup;
  await tab.waitForLoadState();
  expect(submissions[1]).toEqual({ ...submissions[0], mode: 'html' });
  await expect(form.locator('[data-contact-status]')).not.toContainText('SK-1042');
  await tab.close();
});

test('direct WhatsApp contact remains available without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/contact/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Contact SK Visual Studio');
  await expect(page.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute(
    'href',
    bookingHref,
  );
  await expect(page.getByRole('button', { name: submitLabel })).toBeDisabled();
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

test('a real cross-origin redirect only confirms a readable matching response', async ({
  page,
}) => {
  const app = backend();
  let receipt;
  let allowRead = false;
  const server = createServer(async (req, res) => {
    if (req.method === 'POST') {
      let body = '';
      for await (const chunk of req) body += chunk;
      receipt = app.submit(Object.fromEntries(new URLSearchParams(body)));
      res.writeHead(302, { Location: '/receipt', 'Access-Control-Allow-Origin': '*' });
      res.end();
      return;
    }
    if (allowRead) res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(receipt));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/exec`;
    await page.addInitScript(
      ({ endpoint, url }) => {
        const original = window.fetch;
        window.fetch = (input, options) => original(input === endpoint ? url : input, options);
        window.open = () => null;
      },
      { endpoint, url },
    );
    await page.goto('/contact/');
    const form = await fillEnquiry(page);
    const send = form.getByRole('button', { name: submitLabel });
    await send.click();
    await expect(form.locator('[data-contact-status]')).toContainText('couldn’t confirm');
    await expect(form.locator('[data-enquiry-progress]')).toBeHidden();
    expect(receipt.saved).toBe(true);
    expect(app.rows).toHaveLength(2);
    expect(app.emails).toHaveLength(1);
    const firstReceipt = receipt;
    allowRead = true;
    await send.click();
    await expect(form.locator('[data-contact-status]')).toContainText(firstReceipt.reference);
    expect(receipt).toEqual(firstReceipt);
    expect(app.rows).toHaveLength(2);
    expect(app.emails).toHaveLength(1);
    expect(app.emails[0].replyTo).toBe('alex@example.com');
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test('a missing or untrusted endpoint keeps the input and offers direct contact', async ({
  page,
}) => {
  await page.goto('/contact/');
  const form = await fillEnquiry(page);
  for (const url of ['', 'https://example.org/exec']) {
    await form.evaluate((el, url) => (el.dataset.enquiryUrl = url), url);
    await form.getByRole('button', { name: submitLabel }).click();
    await expect(form.locator('[data-contact-status]')).toContainText('unavailable');
    await expect(form.getByLabel('Short message')).toHaveValue('A website for my café.');
    await expect(form.getByRole('link', { name: 'Chat directly on WhatsApp' })).toHaveAttribute(
      'href',
      bookingHref,
    );
  }
});

test('a rejected submission keeps the fields and explains how to correct them', async ({
  page,
}) => {
  await mockEnquiries(page, () => ({ saved: false, reason: 'invalid' }));
  await page.goto('/contact/');
  const form = await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('Check your details');
  await expect(form.getByRole('link', { name: 'Continue on WhatsApp' })).toBeHidden();
  await expect(form.getByRole('button', { name: 'Confirm with Google' })).toBeHidden();
  await expect(form.getByLabel('Short message')).toHaveValue('A website for my café.');
  expect(page.context().pages()).toHaveLength(1);
});
