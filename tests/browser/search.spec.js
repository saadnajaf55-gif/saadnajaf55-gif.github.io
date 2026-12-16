import { expect, test } from '@playwright/test';
import { load } from 'cheerio';

test.use({ javaScriptEnabled: false });

test('search engines can read indexing decisions and public answers without JavaScript', async ({
  page,
  request,
}) => {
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
  for (const url of urls) {
    expect(new URL(url).origin).toBe(origin);
    await page.goto(new URL(url).pathname + '?ref=test');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('main p[data-answer]')).toBeVisible();
  }
});
