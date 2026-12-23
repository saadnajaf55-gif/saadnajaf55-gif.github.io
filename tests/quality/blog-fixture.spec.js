import { expect, test } from '@playwright/test';
import { checkAccessibility } from './accessibility.js';

test.skip(
  () => test.info().project.name !== 'fixture',
  'Synthetic articles exist only in the fixture site.',
);

test('published fixture articles render and navigate without JavaScript', async ({
  browser,
  request,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 850 },
  });
  await page.goto('/blog/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index, follow, max-image-preview:large',
  );
  await expect(page.getByRole('link', { name: /Read article/ })).toHaveText([
    /Fixture local marketing article/,
    /Fixture branding guide/,
    /Fixture related branding article/,
  ]);
  await page.getByRole('link', { name: /Read article.*Fixture branding guide/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture branding guide');
  await expect(page.locator('p[data-answer]')).toBeVisible();
  await expect(page.locator('time[data-published]')).toHaveText('1 March 2025');
  await expect(page.locator('time[data-updated]')).toHaveText('1 April 2025');
  await expect(page.locator('[data-article-author]')).toHaveText('SK Visual Studio');
  const image = page.locator('img[data-featured-image]');
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible();
  const related = page.getByRole('region', { name: 'Related articles' });
  await expect(related.getByRole('link')).toHaveText([
    /Fixture related branding article/,
    /Fixture local marketing article/,
  ]);
  await related.getByRole('link').first().click();
  await expect(page.locator('[data-featured-image]')).toHaveCount(0);
  await expect(page.locator('[data-article-author]')).toHaveText('Fixture Editorial Author');
  await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toHaveCount(0);
  for (const slug of ['fixture-draft', 'fixture-future'])
    expect((await request.get(`/blog/${slug}/`)).status()).toBe(404);
  const rss = await request.get('/rss.xml');
  expect(rss.ok()).toBe(true);
  expect(await rss.text()).toContain('fixture-branding-guide');
  await page.close();
});

for (const colorScheme of ['light', 'dark']) {
  test(`the fixture article table scrolls using a keyboard in ${colorScheme}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/blog/fixture-branding-guide/');
    const region = page.getByRole('region', { name: 'Article table — scroll to view all columns' });
    await region.focus();
    await expect(region).toBeFocused();
    await expect(region).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await checkAccessibility(page, info);
  });
}
