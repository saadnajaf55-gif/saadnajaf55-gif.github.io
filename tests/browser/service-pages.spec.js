import { expect, test } from '@playwright/test';
import { services } from '../../src/data/services.js';
import { endpoint, mockEnquiries, submitLabel } from './enquiry-helper.js';

test('service heroes include one enquiry form and a WhatsApp fallback without scripts', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const path of ['/services/', '/services/uk/', '/services/london/']) {
    await page.goto(path);
    const form = page.locator('main header [data-contact-form]');
    await expect(form.getByLabel('Service required')).toBeDisabled();
    await expect(form.getByRole('link', { name: /WhatsApp/ })).toBeVisible();
  }
  for (const { id, name } of services) {
    for (const suffix of ['', 'perth/']) {
      await page.goto('/services/' + id + '/' + suffix);
      const form = page.locator('main header [data-contact-form]');
      await expect(page.locator('[data-contact-form]')).toHaveCount(1);
      await expect(form.getByRole('heading')).toContainText(name);
      await expect(form.locator('[name=service]')).toHaveValue(name);
      await expect(form.getByRole('link', { name: /WhatsApp/ })).toBeVisible();
    }
  }
  await page.close();
});

test('a service enquiry submits the selected service once and offers WhatsApp after confirmation', async ({
  page,
}) => {
  const submissions = await mockEnquiries(page);
  await page.goto('/services/branding-design/perth/');
  const form = page.locator('main header [data-contact-form]');
  await form.evaluate((el, url) => {
    el.dataset.enquiryUrl = url;
  }, endpoint);
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.getByLabel('Name', { exact: true })).toBeFocused();
  expect(submissions).toHaveLength(0);
  await form.getByLabel('Name', { exact: true }).fill('Test Client');
  await form.getByLabel('Email').fill('client@example.test');
  await form.getByLabel('Phone number').fill('+44 123 456 789');
  await form.getByLabel('Short message').fill('I need a new logo.');
  await form.getByRole('button', { name: submitLabel }).press('Enter');
  await expect(form.getByRole('status').first()).toContainText('SK-1042');
  await expect(form.getByRole('link', { name: 'Continue on WhatsApp' })).toBeFocused();
  expect(page.context().pages()).toHaveLength(1);
  expect(submissions).toHaveLength(1);
  expect(submissions[0].service).toBe('Branding & Design');
});

const ids = [
  'branding-design',
  'social-media-video',
  'websites-online-shops',
  'paid-advertising',
  'local-marketing',
  'seo-ai-search',
];

test('service pages preload the display font used by the main heading', async ({ page }) => {
  await page.goto('/services/seo-ai-search/texas/');
  const preload = page.locator('head link[rel="preload"][as="font"]');
  await expect(preload).toHaveAttribute('href', /source-serif-4-latin-600-normal.*\.woff2$/);
  await expect(preload).toHaveAttribute('crossorigin', 'anonymous');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-family', /Source Serif 4/);
});

test('all services have dedicated indexable pages with package and location links', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/services/');
  const cards = page.getByRole('main').getByRole('list').first();
  for (const id of ids) await expect(cards.locator(`a[href="/services/${id}/"]`)).toBeVisible();
  for (const [index, id] of ids.entries()) {
    await page.goto(`/services/${id}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('main p[data-answer]')).toBeVisible();
    await expect(page.locator('[data-service-package]')).toHaveCount([6, 7, 7, 4, 7, 5][index]);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow, max-image-preview:large',
    );
    await expect(
      page.getByRole('region', { name: 'Relevant packages' }).getByRole('link').first(),
    ).toHaveAttribute('href', /^\/packages\/#/);
    await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Service locations' })).toBeVisible();
  }
  await page.goto('/services/london/');
  const link = page.getByRole('link', { name: 'Websites & Online Shops in London', exact: true });
  await link.click();
  await expect(page).toHaveURL('/services/websites-online-shops/london/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('London');
  await expect(page.locator('[data-service-package]')).toHaveCount(7);
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())[
    '@graph'
  ];
  expect(graph.find((node) => node['@type'] === 'Service').areaServed).toMatchObject([
    { '@type': 'City', name: 'London' },
  ]);
  await expect(
    page
      .getByRole('main')
      .getByRole('link', { name: 'Websites & Online Shops', exact: true })
      .last(),
  ).toHaveAttribute('href', '/services/websites-online-shops/');
  await page.close();
});

test('desktop and mobile service disclosures support hover, keyboard, Escape and touch', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const main = page.getByRole('navigation', { name: 'Main' });
  const disclosure = main.locator('summary[aria-label="Services submenu"]');
  const panel = main.locator('#services-dropdown');
  await expect(panel).toBeHidden();
  await main.getByRole('link', { name: 'Services', exact: true }).hover();
  await expect(panel).toBeVisible();
  await panel.getByRole('link', { name: /Branding & Design/ }).hover();
  await expect(panel).toBeVisible();
  await disclosure.focus();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(disclosure).toBeFocused();
  await disclosure.press('Enter');
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('link')).toHaveCount(7);
  await page.setViewportSize({ width: 320, height: 850 });
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await disclosure.click();
  await expect(panel).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await panel.getByRole('link', { name: /SEO & AI Search/ }).click();
  await expect(page).toHaveURL('/services/seo-ai-search/');
});

test('the Perth AI SEO page answers buyer questions and is linked from its guide without scripts', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/blog/get-business-in-ai-search-answers/');
  await page.getByRole('link', { name: 'AI SEO for Perth businesses' }).click();
  await expect(page).toHaveURL('/services/seo-ai-search/perth/');
  await expect(page).toHaveTitle('AI SEO Perth | AEO & GEO Services | SK Visual Studio');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'AI SEO Services for Perth Businesses',
  );
  await expect(page.locator('main p[data-answer]')).toContainText('delivered remotely');
  await expect(
    page.getByRole('link', { name: 'City of Perth economic development and business support' }),
  ).toHaveAttribute('href', 'https://www.perth.wa.gov.au/businesses/small-business-advice');
  await page.getByRole('heading', { name: 'How is AI SEO performance measured?' }).click();
  await expect(page.getByText(/compare Australian search performance over time/)).toBeVisible();
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())[
    '@graph'
  ];
  expect(graph.find((node) => node['@type'] === 'Service').areaServed).toEqual([
    { '@type': 'City', name: 'Perth', containedInPlace: { '@type': 'Country', name: 'Australia' } },
  ]);
  await page.close();
});

test('the Perth overview explains remote delivery and leads to the existing AI SEO page', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/services/perth/');
  const description =
    'SK Visual Studio helps Perth businesses get enquiries through websites, local marketing and AI search optimisation. We work remotely across Australia.';
  await expect(page.locator('main p[data-answer]')).toHaveText(description);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/services\/perth\/$/,
  );
  await page.getByRole('link', { name: 'SEO & AI Search in Perth' }).click();
  await expect(page).toHaveURL('/services/seo-ai-search/perth/');
  await page.close();
});

test('each expanded city overview links to all six locally relevant service pages', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const [city, name, country] of [
    ['london', 'London', 'UK'],
    ['new-york', 'New York', 'USA'],
    ['toronto', 'Toronto', 'Canada'],
    ['sydney', 'Sydney', 'Australia'],
    ['perth', 'Perth', 'Australia'],
    ['glasgow', 'Glasgow', 'UK'],
  ]) {
    await page.goto(`/services/${city}/`);
    const links = page.getByRole('region', { name: 'Explore services by location' });
    await expect(links.getByRole('link')).toHaveCount(6);
    await expect(
      page
        .getByRole('main')
        .getByRole('list')
        .first()
        .locator(`a[href="/services/branding-design/${city}/"]`),
    ).toBeVisible();
    for (const id of ids)
      await expect(links.locator(`a[href="/services/${id}/${city}/"]`)).toBeVisible();
    await links.locator(`a[href="/services/seo-ai-search/${city}/"]`).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name);
    const graph = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    )['@graph'];
    expect(graph.find((node) => node['@type'] === 'Service').areaServed).toEqual([
      { '@type': 'City', name, containedInPlace: { '@type': 'Country', name: country } },
    ]);
  }
  await page.close();
});

test('clicking the submenu button keeps a menu that hover opened, then toggles it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const disclosure = page.locator('summary[aria-label="Services submenu"]');
  const panel = page.locator('#services-dropdown');
  await disclosure.hover();
  await expect(panel).toBeVisible();
  await disclosure.click();
  await expect(panel).toBeVisible();
  await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
  await disclosure.click();
  await expect(panel).toBeHidden();
  await disclosure.click();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await disclosure.click();
  await expect(panel).toBeVisible();
});

test('a keyboard press closes a menu that hover opened', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const disclosure = page.locator('summary[aria-label="Services submenu"]');
  await disclosure.hover();
  await expect(page.locator('#services-dropdown')).toBeVisible();
  await disclosure.press('Enter');
  await expect(page.locator('#services-dropdown')).toBeHidden();
});

for (const width of [320, 768, 1024, 1440]) {
  test(`process step numbers stay on one line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['branding-design/', 'branding-design/london/']) {
      await page.goto('/services/' + path);
      const numbers = page
        .getByRole('region', { name: 'How we work with you' })
        .locator('li > span');
      await expect(numbers).toHaveText(['1.', '2.', '3.']);
      for (const number of await numbers.all())
        expect(
          await number.evaluate((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return new Set([...range.getClientRects()].map(({ top }) => top)).size;
          }),
        ).toBe(1);
    }
  });
}

test('policy headings load the brand display font', async ({ page }) => {
  for (const path of ['/privacy-policy/', '/cookie-policy/', '/terms-and-conditions/']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS(
      'font-family',
      /Source Serif 4/,
    );
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.fonts].some(
            ({ family, status }) => /Source Serif 4/.test(family) && status === 'loaded',
          ),
        ),
      )
      .toBe(true);
  }
});

test('native service disclosure works with JavaScript disabled', async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 850 },
  });
  await page.goto('/');
  await page.locator('summary[aria-label="Services submenu"]').click();
  await page
    .locator('#services-dropdown')
    .getByRole('link', { name: /Branding & Design/ })
    .click();
  await expect(page).toHaveURL('/services/branding-design/');
  await page.close();
});

test('the mobile Services submenu works with touch input', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).tap();
  await page.getByRole('button', { name: 'Services submenu', exact: true }).tap();
  await expect(page.locator('#services-dropdown')).toBeVisible();
  await page
    .locator('#services-dropdown')
    .getByRole('link', { name: /Local Marketing/ })
    .tap();
  await expect(page).toHaveURL('/services/local-marketing/');
  await page.close();
});
