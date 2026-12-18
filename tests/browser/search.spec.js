import { expect, test } from '@playwright/test';
import { load } from 'cheerio';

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
  for (const url of urls) {
    expect(new URL(url).origin).toBe(origin);
    await page.goto(new URL(url).pathname + '?ref=test');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('main p[data-answer]')).toBeVisible();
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
