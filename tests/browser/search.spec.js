import { expect, test } from '@playwright/test';
import { load } from 'cheerio';
import { services } from '../../src/data/services.js';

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
  expect(urls).not.toContain(`${origin}/services/seo-ai-search/chicago/`);
  for (const url of urls) {
    expect(new URL(url).origin).toBe(origin);
    await page.goto(new URL(url).pathname + '?ref=test');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('main p[data-answer]')).toBeVisible();
    if (
      url.includes('/services/') &&
      [
        'branding-design',
        'social-media-video',
        'websites-online-shops',
        'paid-advertising',
        'local-marketing',
        'seo-ai-search',
      ].includes(new URL(url).pathname.split('/')[2])
    ) {
      const graph = JSON.parse(
        await page.locator('script[type="application/ld+json"]').textContent(),
      )['@graph'];
      expect(graph.find((node) => node['@type'] === 'Service')).toMatchObject({
        url,
        provider: { '@id': `${origin}/#organization` },
      });
      expect(graph.find((node) => node['@type'] === 'BreadcrumbList')).toBeDefined();
    }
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
