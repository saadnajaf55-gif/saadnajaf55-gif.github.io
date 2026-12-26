import { expect, test } from '@playwright/test';
import { load } from 'cheerio';

const missingPath = '/services/branding-design/example-missing-location/';

test('missing routes serve the branded error page with a real 404 and noindex', async ({
  browser,
  request,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  for (const path of ['/example-missing-page/', missingPath]) {
    const response = await page.goto(path);
    expect(response.status()).toBe(404);
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.getByRole('main').getByText('404', { exact: true })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/404\.html$/);
    await expect(page.getByRole('link', { name: 'SK Visual Studio', exact: true })).toBeVisible();
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Back to homepage' }),
    ).toHaveAttribute('href', '/');
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Explore our services' }),
    ).toHaveAttribute('href', '/services/');
    await expect(page.getByRole('main').getByRole('link', { name: 'Contact us' })).toHaveAttribute(
      'href',
      '/contact/',
    );
  }
  await page.getByRole('main').getByRole('link', { name: 'Back to homepage' }).click();
  await expect(page).toHaveURL('/');
  const sitemap = load(await (await request.get('/sitemap.xml')).text(), { xml: true });
  for (const node of sitemap('loc').toArray())
    expect(sitemap(node).text()).not.toMatch(/\/404(?:\.html|\/)?$/);
  expect(await (await request.get('/llms.txt')).text()).not.toMatch(/\/404(?:\.html|\/)>/);
  await page.close();
});

for (const width of [320, 767, 768, 1024, 1280]) {
  test(`404 recovery links work with keyboard and theme controls at ${width}px`, async ({
    page,
    browserName,
  }) => {
    const option = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+' : '';
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    const response = await page.goto(missingPath);
    expect(response.status()).toBe(404);
    const main = page.getByRole('main');
    const home = main.getByRole('link', { name: 'Back to homepage' });
    const services = main.getByRole('link', { name: 'Explore our services' });
    await expect(home).toHaveCSS('background-color', 'rgb(23, 39, 61)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await expect(home).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await services.focus();
    await page.keyboard.press(option + 'Shift+Tab');
    await expect(home).toBeFocused();
    await expect(home).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press(option + 'Tab');
    await expect(services).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/services/');
  });
}
