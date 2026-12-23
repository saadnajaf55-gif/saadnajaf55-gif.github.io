import { expect, test } from '@playwright/test';
import { load } from 'cheerio';
import { services } from '../../src/data/services.js';
import { locations } from '../../src/data/location';

test.use({ javaScriptEnabled: false });

test('search engines can read indexing decisions and public answers without JavaScript', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  const origin = new URL(process.env.SITE_URL ?? 'https://saadnajaf55-gif.github.io').origin;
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
  const sitemapURLs = new Set(urls);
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
          const document = load(await response.text(), { scriptingEnabled: false });
          expect(document('head link[rel="canonical"]').attr('href'), location.pathname).toBe(url);
          expect(document('head meta[name="robots"]').attr('content')).toBe(
            'index, follow, max-image-preview:large',
          );
          expect(document('main h1').length).toBe(1);
          expect(document('main p[data-answer]').text().trim()).toBeTruthy();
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

test('country pages declare reciprocal English alternates and USA is the fallback', async ({
  page,
}) => {
  const origin = new URL(process.env.SITE_URL ?? 'https://saadnajaf55-gif.github.io').origin;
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
