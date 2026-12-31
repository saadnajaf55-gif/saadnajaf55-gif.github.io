import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { load } from 'cheerio';
import { services } from '../../src/data/services.js';
import { locations } from '../../src/data/location';
import { siteOrigin } from '../../src/lib/search.js';

test.use({ javaScriptEnabled: false });

test('search engines can read indexing decisions and public answers without JavaScript', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  const origin = siteOrigin(process.env.SITE_URL);
  const response = await request.get('/robots.txt');
  expect(response.ok()).toBe(true);
  const robots = await response.text();
  expect(robots).toContain('User-agent: *\nAllow: /');

  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const $ = load(await sitemap.text(), { xml: true });
  const urls = $('urlset > url > loc')
    .toArray()
    .map((node) => $(node).text());
  expect(urls).toContain(origin + '/');
  expect(urls).toContain(origin + '/services/');
  expect(urls).toContain(origin + '/packages/');
  expect(urls).toContain(origin + '/contact/');
  for (const location of [
    'uk',
    'canada',
    'australia',
    'pakistan',
    'new-york',
    'london',
    'toronto',
    'sydney',
    'karachi',
    'glasgow',
    'california',
    'florida',
    'alaska',
    'new-york-state',
    'wyoming',
  ]) {
    expect(urls).toContain(`${origin}/services/${location}/`);
  }
  const llms = await (await request.get('/llms.txt')).text();
  for (const path of [
    'branding-design',
    'social-media-video',
    'websites-online-shops',
    'paid-advertising',
    'local-marketing',
    'seo-ai-search',
    'branding-design/new-york',
    'branding-design/lahore',
    'social-media-video/london',
    'websites-online-shops/london',
    'paid-advertising/new-york',
    'local-marketing/london',
    'seo-ai-search/karachi',
  ]) {
    const href = `${origin}/services/${path}/`;
    expect(urls).toContain(href);
    expect(llms).toContain(href);
  }
  for (const city of ['london', 'new-york', 'toronto', 'sydney']) {
    for (const { id } of services) {
      const href = `${origin}/services/${id}/${city}/`;
      expect(urls).toContain(href);
      expect(llms).toContain(href);
    }
  }
  for (const file of readdirSync('dist', { recursive: true }).filter((name) =>
    name.endsWith('.js'),
  )) {
    expect(readFileSync(`dist/${file}`, 'utf8').includes('923144245331'), file).toBe(false);
  }
  const sitemapURLs = new Set(urls);
  for (const route of ['/privacy-policy/', '/cookie-policy/', '/terms-and-conditions/']) {
    expect(sitemapURLs.has(origin + route)).toBe(false);
    expect(llms).not.toContain(origin + route);
    await page.goto(route);
    await expect(page.locator('head meta[name=robots]')).toHaveAttribute(
      'content',
      'noindex, follow',
    );
    await expect(page.locator('head link[rel=canonical]')).toHaveAttribute('href', origin + route);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('main p[data-answer]')).toBeVisible();
  }
  expect(sitemapURLs.has(`${origin}/404.html`)).toBe(false);
  expect(llms).not.toContain(`${origin}/404.html`);
  for (const market of locations) {
    for (const area of [market, ...market.cities, ...(market.regions ?? [])]) {
      for (const { id } of services) {
        const href = `${origin}/services/${id}/${area.slug}/`;
        expect(sitemapURLs.has(href), href).toBe(true);
        expect(llms).toContain(href);
      }
    }
  }
  expect(sitemapURLs.size).toBe(urls.length);

  // Check the initial response of every published route, including newly generated pages.
  // Batching HTTP requests avoids opening over a thousand full browser documents in sequence.
  for (let offset = 0; offset < urls.length; offset += 12) {
    await Promise.all(
      urls.slice(offset, offset + 12).map(async (url) => {
        const location = new URL(url);
        expect(location.origin).toBe(origin);
        const response = await request.get(location.pathname + '?ref=test');
        try {
          expect(response.ok(), location.pathname).toBe(true);
          const html = await response.text();
          expect(html.includes('923144245331'), location.pathname).toBe(false);
          const document = load(html, { scriptingEnabled: false });
          for (const link of document('a[href^="https://wa.me/"]').toArray())
            expect(document(link).attr('href')).toBe('https://wa.me/message/7Y66ROVV2FLCC1');
          expect(document('head link[rel="canonical"]').attr('href'), location.pathname).toBe(url);
          expect(document('head meta[name="robots"]').attr('content')).toBe(
            'index, follow, max-image-preview:large',
          );
          expect(document('main h1').length).toBe(1);
          expect(document('main p[data-answer]').text().trim()).toBeTruthy();
          if (location.pathname.startsWith('/services/')) {
            expect(document('main header [data-contact-form]').length, location.pathname).toBe(1);
            expect(document('main [data-contact-form]').length, location.pathname).toBe(1);
          }
          expect(document('body > main + footer').length).toBe(1);
          expect(document('body > footer nav[aria-label="Our services"] a').length).toBe(
            services.length,
          );
          if (
            services.some(({ id }) => location.pathname.split('/')[2] === id) &&
            location.pathname.startsWith('/services/')
          ) {
            const graph = JSON.parse(document('script[type="application/ld+json"]').text())[
              '@graph'
            ];
            expect(graph.find((node) => node['@type'] === 'Service')).toMatchObject({
              url,
              provider: { '@id': `${origin}/#organization` },
            });
            expect(graph.find((node) => node['@type'] === 'BreadcrumbList')).toBeDefined();
          }
        } finally {
          await response.dispose();
        }
      }),
    );
  }

  // Retain rendered no-script checks for each primary page type and the missing route.
  for (const path of [
    '/',
    '/services/',
    '/services/perth/',
    '/services/branding-design/',
    '/services/branding-design/perth/',
    '/services/seo-ai-search/california/',
    '/services/paid-advertising/usa/',
    '/packages/',
    '/blog/',
    '/blog/choose-brand-colours/',
    '/contact/',
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('main p[data-answer]')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
  }
});

test('the website exposes the Business Profile details and official listing without JavaScript', async ({
  page,
  request,
}) => {
  const map =
    'https://www.google.com/maps/place/SK+Visual+Studio/data=!4m2!3m1!1s0x0:0x17e507ed710c3223';
  const review = 'https://g.page/r/CSMyDHHtB-UXECE/review';
  const countries = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Pakistan'];
  for (const path of ['/', '/contact/']) {
    await page.goto(path);
    const contact = page.getByRole('region', { name: 'Contact SK Visual Studio' });
    for (const country of countries) await expect(contact).toContainText(country);
    await expect(contact).toContainText('Open 24 hours every day');
    await expect(
      contact.getByRole('link', { name: 'View SK Visual Studio on Google Maps' }),
    ).toHaveAttribute('href', map);
    await expect(contact.getByRole('link', { name: 'Leave a Google review' })).toHaveAttribute(
      'href',
      review,
    );
    const answer = page.locator('main p[data-answer]');
    await expect(answer).toContainText('SK Visual Studio');
    const graph = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    )['@graph'];
    expect(graph.find((node) => node['@type'] === 'Organization')).toMatchObject({
      sameAs: expect.arrayContaining([map]),
      areaServed: countries.map((name) => ({ '@type': 'Country', name })),
    });
  }
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain(map);
  expect(llms).toContain('Open 24 hours every day');
  expect(llms).not.toContain('923144245331');
});

test('country pages declare reciprocal English alternates and USA is the fallback', async ({
  page,
}) => {
  const origin = siteOrigin(process.env.SITE_URL);
  const markets = {
    'en-US': '/services/',
    'en-GB': '/services/uk/',
    'en-CA': '/services/canada/',
    'en-AU': '/services/australia/',
    'en-PK': '/services/pakistan/',
    'x-default': '/services/',
  };
  for (const path of new Set(Object.values(markets))) {
    await page.goto(path);
    await expect(page.locator('head link[rel="alternate"][hreflang]')).toHaveCount(6);
    for (const [language, href] of Object.entries(markets)) {
      await expect(
        page.locator(`head link[rel="alternate"][hreflang="${language}"]`),
      ).toHaveAttribute('href', origin + href);
    }
  }
  await page.goto('/services/london/');
  await expect(page.locator('head link[rel="alternate"][hreflang]')).toHaveCount(0);
});
