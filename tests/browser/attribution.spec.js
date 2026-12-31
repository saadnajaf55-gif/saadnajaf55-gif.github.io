import { expect, test } from '@playwright/test';
import { backend } from '../support/apps-script.js';
import { endpoint, fillEnquiry, mockEnquiries, submitLabel } from './enquiry-helper.js';
import { consent, simulatedMeasurement } from './measurement-helper.js';

const campaignKey = 'sk-visual-studio:campaign';
const storedCampaign = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), campaignKey);

/** Read the last saved enquiry as an object keyed by column heading. */
const savedRow = ({ rows }) =>
  Object.fromEntries(rows[0].map((heading, i) => [heading, rows.at(-1)[i]]));

async function send(page) {
  const form = await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-');
}

test('reloading a paid landing page keeps the full campaign for the CRM row', async ({ page }) => {
  await simulatedMeasurement(page);
  const app = backend();
  app.script.migrateCrm_();
  await mockEnquiries(page, app.submit);
  await page.goto('/contact/?gclid=abc123&utm_source=google&utm_campaign=summer&campaignid=42');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  expect(page.url()).toMatch(/\?gclid=abc123$/);
  await page.reload();
  await send(page);
  expect(savedRow(app)).toMatchObject({
    GCLID: 'abc123',
    'Campaign name': 'summer',
    'Campaign ID': '42',
    'Attribution consent': 'granted',
  });
});

test('a page outside the measured address format keeps permitted campaign details', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  const app = backend();
  app.script.migrateCrm_();
  await mockEnquiries(page, app.submit);
  await page.goto('/services/?gclid=abc123&utm_campaign=summer');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await page.goto('/blog/page/2/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect((await storedCampaign(page))?.last.params.gclid).toBe('abc123');
  await page.goto('/contact/');
  await send(page);
  expect(savedRow(app)).toMatchObject({ GCLID: 'abc123', 'Original landing page': '/services/' });
});

test('the package on the form is the package recorded with the enquiry', async ({ page }) => {
  await simulatedMeasurement(page);
  const app = backend();
  app.script.migrateCrm_();
  await mockEnquiries(page, app.submit);
  await page.goto('/packages/#digital-marketing');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await page.goto('/contact/?package=web-development-premium#contact');
  await expect(page.locator('[data-package-summary]')).toContainText('Premium');
  await send(page);
  const row = savedRow(app);
  expect(row.Message).toContain('Premium package');
  expect(row).toMatchObject({
    'Package category': 'web-development',
    'Selected package': 'Premium',
  });
});

test('a paid meeting request keeps its campaign through direct visits and records its context', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  const app = backend();
  app.script.migrateCrm_();
  await mockEnquiries(page, app.submit);
  await page.goto(
    '/services/?gbraid=TESTgbraid&wbraid=TESTwbraid&utm_source=google&utm_medium=cpc&utm_campaign=summer&utm_id=s1&utm_content=a&utm_term=design&campaignid=42&keyword=logo+design&email=private%40example.com',
  );
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await page.goto('/packages/');
  await page.goto('/services/branding-design/london/');
  await page.getByRole('main').getByRole('link', { name: 'Book a meeting' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
  await dialog.locator('form').evaluate((form, url) => (form.dataset.enquiryUrl = url), endpoint);
  await dialog.getByLabel('Name', { exact: true }).fill('Alex Khan');
  await dialog.getByLabel('Email').fill('alex@example.com');
  await dialog.getByLabel('Phone number').fill('+44 123 456 789');
  await dialog.getByLabel('Preferred time to contact').fill('Tuesday, 3 pm GMT');
  await dialog.getByRole('button', { name: submitLabel }).click();
  await expect(dialog.locator('[data-contact-status]')).toContainText('SK-');
  const row = savedRow(app);
  expect(row).toMatchObject({
    'Enquiry type': 'meeting',
    'Original landing page': '/services/',
    'Conversion page': '/services/branding-design/london/',
    'Traffic source': 'google',
    'Traffic medium': 'cpc',
    'Campaign name': 'summer',
    'Campaign ID': '42',
    Keyword: 'logo design',
    GBRAID: 'TESTgbraid',
    WBRAID: 'TESTwbraid',
    Service: 'Branding & Design',
    'Target market': 'uk',
    Location: 'london',
    'Attribution consent': 'granted',
    'Lead status': 'New',
    Notification: 'SENT',
  });
  expect(row.Message).toContain('Preferred time to contact: Tuesday, 3 pm GMT');
  expect(JSON.stringify(row)).not.toContain('private');
});

test('a homepage enquiry without permission is saved, notified and confirmed once', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  const app = backend();
  app.script.migrateCrm_();
  await mockEnquiries(page, app.submit);
  await page.goto('/?gclid=abc123&utm_campaign=summer');
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  await send(page);
  const row = savedRow(app);
  await expect(page.locator('[data-reference]').first()).toHaveText(row.Reference);
  expect(app.rows).toHaveLength(2);
  expect(app.emails).toHaveLength(1);
  expect(app.emails[0].subject).toContain(row.Reference);
  expect(row).toMatchObject({ 'Attribution consent': 'denied', 'Conversion page': '', GCLID: '' });
  expect(JSON.stringify(row)).not.toMatch(/abc123|summer/);
});

test('hosted confirmation finds the saved row, while a page refresh starts a new enquiry', async ({
  page,
}) => {
  const app = backend();
  let lose = true;
  const receipts = [];
  await mockEnquiries(page, (data) => {
    const receipt = app.submit(data);
    receipts.push(data.mode === 'html' ? receipt.result : receipt);
    return lose ? null : receipts.at(-1);
  });
  await page.goto('/contact/');
  const form = await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('couldn’t confirm');
  lose = false;
  const popup = page.waitForEvent('popup');
  await form.getByRole('button', { name: 'Confirm with Google' }).click();
  const tab = await popup;
  await tab.waitForLoadState();
  await tab.close();
  expect(receipts[1]).toEqual(receipts[0]);
  expect(app.rows).toHaveLength(2);
  expect(app.emails).toHaveLength(1);
  // The browser keeps no enquiry details, so it cannot recognise the earlier attempt.
  await page.reload();
  await send(page);
  expect(app.rows).toHaveLength(3);
  expect(app.rows[2][0]).not.toBe(app.rows[1][0]);
});
