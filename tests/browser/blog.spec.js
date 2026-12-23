import { expect, test } from '@playwright/test';

test('the public blog index is crawlable only when articles are published', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/blog/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog');
  await expect(page.getByRole('link', { name: 'Subscribe via RSS' })).toHaveAttribute(
    'href',
    '/rss.xml',
  );
  await expect(page.locator('head link[type="application/rss+xml"]')).toHaveCount(1);
  const articles = page.getByRole('link', { name: /Read article/ });
  if (await articles.count()) {
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow, max-image-preview:large',
    );
    await expect(page.locator('main p[data-answer]')).toBeVisible();
  } else {
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    await expect(
      page.getByRole('heading', { name: 'Our first article is coming soon' }),
    ).toBeVisible();
  }
  await page.close();
});
