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

test('blog pages lead to every article without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 850 },
  });
  await page.goto('/blog/');
  const pagination = page.getByRole('navigation', { name: 'Blog pages' });
  test.skip(!(await pagination.count()), 'The published articles fit on one page.');
  const total = await pagination.getByRole('link', { name: /^Page \d+$/ }).count();
  const articles = new Set();
  for (let number = 1; number <= total; number += 1) {
    await expect(page).toHaveURL(number === 1 ? /\/blog\/$/ : new RegExp(`/blog/page/${number}/$`));
    await expect(pagination.locator('[aria-current="page"]')).toHaveText(String(number));
    await expect(pagination.getByRole('link', { name: 'Newer articles' })).toHaveCount(
      number === 1 ? 0 : 1,
    );
    const links = await page
      .locator('[data-blog-article-link]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(articles.has(link), link).toBe(false);
      articles.add(link);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    const older = pagination.getByRole('link', { name: 'Older articles' });
    if (number < total) await older.click();
    else await expect(older).toHaveCount(0);
  }
  await page.close();
});
