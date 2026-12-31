import { expect, test } from '@playwright/test';
import { simulatedMeasurement, events, settings, consent } from './measurement-helper.js';
import { fillEnquiry, mockEnquiries, submitLabel, endpoint } from './enquiry-helper.js';
import { backend } from '../support/apps-script.js';

test('the unconfigured preview never loads a tag and offers the privacy pages', async ({
  page,
}) => {
  const requests = [];
  await page.context().route('https://www.googletagmanager.com/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/contact/?gclid=abc123');
  await settings(page).click();
  await expect(consent(page)).toContainText('Optional tracking is off');
  await expect(consent(page).getByRole('link')).toHaveAttribute('href', '/cookie-policy/');
  await expect(page.getByRole('link', { name: 'Privacy Policy' }).first()).toHaveAttribute(
    'href',
    '/privacy-policy/',
  );
  expect(requests).toEqual([]);
});

test('consent precedes GTM, choices persist, and withdrawal stops collection', async ({ page }) => {
  const requests = await simulatedMeasurement(page);
  await page.goto(
    '/services/branding-design/london/?gclid=abc123&utm_source=google&email=test%40example.com',
  );
  await expect(consent(page)).toBeVisible();
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('sk-visual-studio:campaign'))).toBeNull();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  await page.reload();
  await expect(consent(page)).toBeHidden();
  expect(requests).toEqual([]);
  await settings(page).click();
  await consent(page).getByRole('checkbox', { name: 'Analytics' }).check();
  await consent(page).getByRole('button', { name: 'Save preferences' }).click();
  await expect.poll(() => requests.length).toBe(1);
  expect(await page.evaluate(() => Array.from(window.dataLayer[0]))).toEqual([
    'consent',
    'default',
    {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    },
  ]);
  expect(await events(page)).toContainEqual(
    expect.objectContaining({
      event: 'sk_consent',
      analytics_storage: 'granted',
      ad_storage: 'denied',
    }),
  );
  expect(await events(page)).toContainEqual(
    expect.objectContaining({
      event: 'view_service',
      service_id: 'branding-design',
      market: 'uk',
      location: 'london',
    }),
  );
  expect(page.url()).not.toContain('?');
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  expect(await page.evaluate(() => localStorage.getItem('sk-visual-studio:campaign'))).toBeNull();
  const after = await events(page);
  expect(after.filter((x) => x.event === 'sk_consent')).toHaveLength(3);
  await page.getByRole('main').getByRole('link', { name: 'Book a consultation' }).first().click();
  expect(await events(page)).toEqual(after);
  await page.goto('/contact/');
  await expect(consent(page)).toBeHidden();
  expect(requests).toHaveLength(1);
});

test('campaign and package context follow a saved contact enquiry without exposing form fields', async ({
  page,
}) => {
  const requests = await simulatedMeasurement(page);
  const app = backend();
  app.script.migrateCrm_();
  const submissions = await mockEnquiries(page, app.submit);
  await page.goto(
    '/services/branding-design/london/?gclid=abc123&utm_campaign=summer&campaignid=42&keyword=local+seo&bad=private%40example.com',
  );
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await expect.poll(() => requests.length).toBe(1);
  expect(page.url()).toMatch(/\?gclid=abc123$/);
  await page.locator('main a[href^="/packages/#"]').first().click();
  await expect(page).toHaveURL(/packages\/#/);
  await expect
    .poll(async () => (await events(page)).some((x) => x.event === 'view_pricing'))
    .toBe(true);
  await page.locator('[data-package-card]:visible .package-compare').first().click();
  expect(await events(page)).toContainEqual(expect.objectContaining({ event: 'package_compare' }));
  await page.goto('/contact/');
  const form = await fillEnquiry(page);
  await page.evaluate(() => {
    window.open = () => null;
  });
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-');
  const row = Object.fromEntries(app.rows[0].map((key, i) => [key, app.rows[1][i]]));
  expect(row).toMatchObject({
    'Original landing page': '/services/branding-design/london/',
    'Conversion page': '/contact/',
    GCLID: 'abc123',
    'Campaign ID': '42',
    Keyword: 'local seo',
    'Enquiry type': 'contact',
  });
  expect(row['Selected package']).toBeTruthy();
  expect(submissions).toHaveLength(1);
  expect((await events(page)).filter((x) => x.event === 'generate_lead')).toEqual([
    expect.objectContaining({
      event_id: submissions[0].submissionId,
      service_id: 'websites-online-shops',
    }),
  ]);
  expect(JSON.stringify(await events(page))).not.toMatch(
    /abc123|Alex Khan|example.com|123 456|café|local seo/,
  );
  expect((await events(page)).filter((x) => x.event === 'whatsapp_click')).toHaveLength(0);
  await form.getByRole('button', { name: 'Copy message' }).click();
  const popup = page.waitForEvent('popup');
  await form.getByRole('link', { name: 'Continue on WhatsApp' }).click();
  await (await popup).close();
  expect((await events(page)).filter((x) => x.event === 'whatsapp_click')).toHaveLength(1);
  await page.reload();
  await expect(consent(page)).toBeHidden();
  expect((await events(page)).filter((x) => x.event === 'generate_lead')).toHaveLength(0);
});

test('blocking GTM or losing the response cannot turn a click into a conversion', async ({
  page,
}) => {
  await simulatedMeasurement(page, { blocked: true });
  const submissions = await mockEnquiries(page, (_, count) =>
    count === 1 ? null : { saved: true, reference: 'SK-1042' },
  );
  await page.goto('/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await page.getByRole('main').getByRole('link', { name: 'Book a meeting', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
  await dialog.locator('form').evaluate((el, url) => (el.dataset.enquiryUrl = url), endpoint);
  await dialog.getByLabel('Name', { exact: true }).fill('Test');
  await dialog.getByLabel('Email').fill('test@example.org');
  await dialog.getByLabel('Phone number').fill('+44 123 456 789');
  await dialog.getByLabel('Preferred time to contact').fill('Monday 2pm');
  await page.evaluate(() => {
    window.open = () => null;
  });
  const send = dialog.getByRole('button', { name: submitLabel });
  await send.click();
  await expect(dialog.getByRole('button', { name: 'Confirm with Google' })).toBeVisible();
  expect((await events(page)).map((x) => x.event)).toContain('enquiry_submission_error');
  expect((await events(page)).map((x) => x.event)).not.toContain('meeting_request_submitted');
  await send.click();
  await expect(dialog.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(submissions[0]).toEqual(submissions[1]);
  expect((await events(page)).filter((x) => x.event === 'meeting_request_submitted')).toHaveLength(
    1,
  );
  expect((await events(page)).map((x) => x.event)).not.toContain('generate_lead');
});

test('rejected advertising still allows the form and sends no campaign fields', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  const submissions = await mockEnquiries(page);
  await page.goto('/contact/?gclid=abc123');
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  const form = await fillEnquiry(page);
  await page.evaluate(() => {
    window.open = () => null;
  });
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(JSON.parse(submissions[0].tracking)).toEqual({ type: 'contact', consent: 'denied' });
  expect(await events(page)).toEqual([]);
});

test('browser privacy signals override stored permission', async ({ page }) => {
  const requests = await simulatedMeasurement(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true });
    localStorage.setItem(
      'sk-visual-studio:consent',
      JSON.stringify({ analytics: true, advertising: true, time: Date.now(), version: 1 }),
    );
  });
  await page.goto('/');
  await settings(page).click();
  await expect(consent(page)).toContainText('Optional tracking is off');
  expect(requests).toEqual([]);
});

test('advertising only works with blocked browser storage and skips analytics events', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, key, {
        get() {
          throw Error('Storage disabled');
        },
      });
  });
  const submissions = await mockEnquiries(page);
  await page.goto('/contact/?utm_source=google&gclid=abc123');
  await consent(page).getByRole('button', { name: 'Manage preferences' }).click();
  await consent(page).getByRole('checkbox', { name: 'Advertising' }).check();
  await consent(page).getByRole('button', { name: 'Save preferences' }).click();
  const form = await fillEnquiry(page);
  await page.evaluate(() => {
    window.open = () => null;
  });
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(JSON.parse(submissions[0].tracking).campaign.first.params.gclid).toBe('abc123');
  expect((await events(page)).map((item) => item.event)).toEqual([
    'gtm.js',
    'sk_consent',
    'sk_ready',
    'generate_lead',
  ]);
  await page.reload();
  await expect(consent(page)).toBeVisible();
});

test('withdrawal during uncertainty removes attribution on retry without changing the submission ID', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  const submissions = await mockEnquiries(page, (_, count) =>
    count === 1 ? null : { saved: true, reference: 'SK-1042' },
  );
  await page.goto('/contact/?gclid=abc123');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  const form = await fillEnquiry(page);
  await page.evaluate(() => {
    window.open = () => null;
  });
  const send = form.getByRole('button', { name: submitLabel });
  await send.click();
  await expect(form.locator('[data-contact-status]')).toContainText('couldn’t confirm');
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  await send.click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(submissions[1].submissionId).toBe(submissions[0].submissionId);
  expect(JSON.parse(submissions[1].tracking)).toEqual({ type: 'contact', consent: 'denied' });
  expect((await events(page)).map((x) => x.event)).not.toContain('generate_lead');
  expect(page.url()).not.toContain('gclid');
});

test('validation and server rejection never count as conversions', async ({ page }) => {
  await simulatedMeasurement(page);
  await mockEnquiries(page, () => ({ saved: false, reason: 'invalid' }));
  await page.goto('/contact/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  const form = page.locator('[data-contact-form]');
  await form.getByRole('button', { name: submitLabel }).click();
  await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('Check your details');
  const names = (await events(page)).map((item) => item.event);
  expect(names).toContain('enquiry_validation_error');
  expect(names.filter((name) => name === 'contact_form_start')).toHaveLength(1);
  expect(names).not.toContain('generate_lead');
  expect(names).not.toContain('meeting_request_submitted');
});

test('a later advertising grant keeps the click for the linker without repeating the analytics page view', async ({
  page,
}) => {
  const requests = await simulatedMeasurement(page);
  await page.goto(
    '/services/seo-ai-search/texas/?gclid=abc123&utm_campaign=spring&email=private%40example.com',
  );
  await consent(page).getByRole('button', { name: 'Manage preferences' }).click();
  await consent(page).getByRole('checkbox', { name: 'Analytics' }).check();
  await consent(page).getByRole('button', { name: 'Save preferences' }).click();
  expect(page.url()).not.toContain('?');
  expect(await page.evaluate(() => localStorage.getItem('sk-visual-studio:campaign'))).toBeNull();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  expect(page.url()).toMatch(/\?gclid=abc123$/);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('sk-visual-studio:campaign')).first.params,
    ),
  ).toEqual({ gclid: 'abc123', utm_campaign: 'spring' });
  await settings(page).click();
  await consent(page).getByRole('checkbox', { name: 'Analytics' }).uncheck();
  await consent(page).getByRole('button', { name: 'Save preferences' }).click();
  expect(page.url()).toMatch(/\?gclid=abc123$/);
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  expect(page.url()).not.toContain('?');
  expect(await page.evaluate(() => window.skMeasurementConsent)).toEqual({
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  expect(page.url()).not.toContain('gclid');
  const layer = await events(page);
  expect(layer.filter((x) => x.event === 'sk_ready')).toEqual([
    {
      event: 'sk_ready',
      page_path: '/services/seo-ai-search/texas/',
      analytics_start: true,
      advertising_start: false,
    },
    {
      event: 'sk_ready',
      page_path: '/services/seo-ai-search/texas/',
      analytics_start: false,
      advertising_start: true,
    },
  ]);
  expect(layer.filter((x) => x.event === 'view_service')).toHaveLength(1);
  expect(JSON.stringify(layer)).not.toMatch(/abc123|private@example.com|spring/);
  expect(requests).toHaveLength(1);
});

test('a delayed tag can check current permission before processing earlier grants', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  let finish;
  const gate = new Promise((resolve) => {
    finish = resolve;
  });
  await page.context().route('https://www.googletagmanager.com/**', async (route) => {
    await gate;
    await route.fulfill({
      contentType: 'application/javascript',
      body: `window.deferredGrants = window.dataLayer.filter(e=>e.event==='sk_ready' && (window.skMeasurementConsent.analytics_storage==='granted' || window.skMeasurementConsent.ad_storage==='granted')).length;`,
    });
  });
  await page.goto('/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  finish();
  await expect.poll(() => page.evaluate(() => window.deferredGrants)).toBe(0);
});

test('a denied or unsafe referrer cannot leak raw query information to GTM', async ({ page }) => {
  const requests = await simulatedMeasurement(page);
  await page.addInitScript(() => {
    Object.defineProperty(document, 'referrer', {
      value: 'https://example.org/?email=private%40example.org',
    });
  });
  await page.goto('/contact/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  expect(requests).toHaveLength(0);
  expect(await events(page)).toEqual([]);
});

test('a repeat consent choice is inert and no post-withdrawal action emits events', async ({
  page,
}) => {
  const requests = await simulatedMeasurement(page);
  await page.goto('/packages/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  const before = await events(page);
  expect(before.filter((x) => x.event === 'sk_consent')).toHaveLength(2);
  await page.locator('[data-category]').nth(1).click();
  expect(await events(page)).toEqual(before);
  expect(requests).toHaveLength(1);
});

test('expired permission clears attribution and requires a fresh choice', async ({ page }) => {
  const requests = await simulatedMeasurement(page);
  await page.addInitScript(() => {
    localStorage.setItem(
      'sk-visual-studio:consent',
      JSON.stringify({
        version: 1,
        analytics: true,
        advertising: true,
        time: Date.now() - 181 * 86400000,
      }),
    );
    localStorage.setItem('sk-visual-studio:campaign', '{}');
  });
  await page.goto('/contact/?gclid=abc123');
  await expect(consent(page)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('sk-visual-studio:campaign'))).toBeNull();
  expect(requests).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(consent(page)).toBeHidden();
  const submissions = await mockEnquiries(page);
  const form = await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(JSON.parse(submissions[0].tracking).consent).toBe('denied');
  expect(requests).toEqual([]);
});

test('invalid container or noncanonical origin cannot start measurement', async ({ page }) => {
  const requests = [];
  await page.context().route('https://**/*', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  for (const id of ['GTM-invalid', 'GTM-TEST']) {
    await page.route('**/contact/', async (route) => {
      const response = await route.fetch();
      let body = (await response.text()).replace(
        /data-measurement(?:="[^"]*")?/,
        'data-measurement="' + id + '"',
      );
      if (id === 'GTM-invalid')
        body = body.replace(
          /(<link rel="canonical" href=")https:\/\/[^/]+/,
          '$1' + new URL(route.request().url()).origin,
        );
      await route.fulfill({ response, body });
    });
    await page.goto('/contact/');
    await settings(page).click();
    await expect(consent(page)).toContainText('Optional tracking is off');
    expect(await events(page)).toEqual([]);
    await page.unroute('**/contact/');
  }
  expect(requests).toEqual([]);
});

test('double submit, hosted fallback and retry count only the readable receipt', async ({
  page,
}) => {
  await simulatedMeasurement(page);
  const submissions = await mockEnquiries(page, (_, count) =>
    count === 1 ? null : { saved: true, reference: 'SK-1042' },
  );
  await page.goto('/contact/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  const form = await fillEnquiry(page);
  await form.evaluate((el) => {
    window.open = () => null;
    el.requestSubmit();
    el.requestSubmit();
  });
  await expect(form.locator('[data-contact-status]')).toContainText('couldn’t confirm');
  expect(submissions).toHaveLength(1);
  const popup = page.waitForEvent('popup');
  await form.getByRole('button', { name: 'Confirm with Google' }).click();
  const tab = await popup;
  await tab.waitForLoadState();
  await tab.close();
  expect(submissions[1]).toEqual({ ...submissions[0], mode: 'html' });
  expect((await events(page)).map((e) => e.event)).not.toContain('generate_lead');
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
  expect(submissions[2]).toEqual(submissions[0]);
  expect((await events(page)).filter((e) => e.event === 'generate_lead')).toHaveLength(1);
  await form.getByRole('link', { name: 'Continue on WhatsApp' }).evaluate((link) => {
    link.addEventListener('click', (event) => event.preventDefault(), { once: true });
    link.click();
  });
  expect((await events(page)).map((e) => e.event)).not.toContain('whatsapp_click');
});

test('withdrawal invalidates queued events even after a fresh grant', async ({ page }) => {
  await simulatedMeasurement(page);
  await page.goto('/contact/');
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  await fillEnquiry(page);
  const start = (await events(page)).find((e) => e.event === 'contact_form_start');
  expect(start.analytics_epoch).toBeGreaterThan(0);
  await settings(page).click();
  await consent(page).getByRole('checkbox', { name: 'Advertising' }).uncheck();
  await consent(page).getByRole('button', { name: 'Save preferences' }).click();
  const current = () => page.evaluate(() => window.skMeasurementEpoch);
  expect((await current()).analytics).toBe(start.analytics_epoch);
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Reject all' }).click();
  await settings(page).click();
  await consent(page).getByRole('button', { name: 'Accept all' }).click();
  expect((await current()).analytics).toBeGreaterThan(start.analytics_epoch);
  expect((await current()).advertising).toBeGreaterThan(start.advertising_epoch);
  expect((await events(page)).filter((e) => e.event === 'sk_ready')).toHaveLength(1);
});

// Model the draft's destination conditions without loading Google libraries.
for (const [choice, analytics, ads] of [
  ['Reject all', false, false],
  ['Analytics', true, false],
  ['Advertising', false, true],
  ['Accept all', true, true],
]) {
  test('isolated destinations for ' + choice, async ({ page }) => {
    await simulatedMeasurement(page);
    await mockEnquiries(page);
    await page.context().route('https://www.googletagmanager.com/**', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `
          window.deliveries = [];
          const layer = window.dataLayer;
          let queued = {};
          function process(item) {
            if (item.event === 'sk_consent') queued = item;
            const current = window.skMeasurementConsent;
            const active = name => current[name] === 'granted' && queued[name] === 'granted';
            if (current.ad_personalization !== 'denied') return;
            if (active('analytics_storage')) {
              if (item.event === 'sk_ready' && item.analytics_start) window.deliveries.push('page_view');
              if (item.analytics_epoch === window.skMeasurementEpoch.analytics &&
                  ['contact_form_start','generate_lead'].includes(item.event)) window.deliveries.push(item.event);
            }
            if (active('ad_storage') && active('ad_user_data') &&
                item.advertising_epoch === window.skMeasurementEpoch.advertising &&
                item.event === 'generate_lead' && item.form_type === 'contact' && item.event_id)
              window.deliveries.push('ads:contact');
          }
          layer.forEach(process);
          layer.push = item => { process(item); return Array.prototype.push.call(layer, item); };
        `,
      }),
    );
    await page.goto('/contact/?gclid=abc123');
    const dialog = consent(page);
    if (choice === 'Analytics' || choice === 'Advertising') {
      await dialog.getByRole('button', { name: /manage/i }).click();
      await dialog.getByRole('checkbox', { name: choice }).check();
      await dialog.getByRole('button', { name: 'Save preferences' }).click();
    } else await dialog.getByRole('button', { name: choice }).click();
    const form = await fillEnquiry(page);
    await page.evaluate(() => {
      window.open = () => null;
    });
    await form.getByRole('button', { name: submitLabel }).click();
    await expect(form.locator('[data-contact-status]')).toContainText('SK-1042');
    const expected = analytics ? ['page_view', 'contact_form_start', 'generate_lead'] : [];
    if (ads) expected.push('ads:contact');
    const deliveries = () => page.evaluate(() => window.deliveries ?? []);
    await expect.poll(deliveries).toEqual(expected);
    expect(await page.evaluate(() => !!localStorage.getItem('sk-visual-studio:campaign'))).toBe(
      ads,
    );
    await page
      .getByRole('dialog', { name: 'Enquiry received' })
      .getByRole('button', { name: 'Close' })
      .click();
    await settings(page).click();
    await dialog.getByRole('button', { name: 'Reject all' }).click();
    await fillEnquiry(page);
    await expect.poll(deliveries).toEqual(expected);
    expect(await page.evaluate(() => localStorage.getItem('sk-visual-studio:campaign'))).toBeNull();
  });
}
