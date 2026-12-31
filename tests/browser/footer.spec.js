import { expect, test } from '@playwright/test';
import { navigation, contactHref, serviceHref } from '../../src/data/navigation.js';
import { bookingHref } from '../../src/data/booking.js';
import { services } from '../../src/data/services.js';

const quickLinks = [{ label: 'Home', href: '/' }, ...navigation];
const expectedSocialProfiles = [
  ['Facebook', 'https://www.facebook.com/theskvisualstudio'],
  ['Instagram', 'https://www.instagram.com/theskvisualstudio/'],
  ['YouTube', 'https://www.youtube.com/@theskvisualstudio'],
  ['TikTok', 'https://www.tiktok.com/@theskvisualstudio'],
  ['LinkedIn', 'https://www.linkedin.com/company/theskvisualstudio'],
];

async function expectFooter(page) {
  const footer = page.getByRole('contentinfo');
  await expect(footer).toHaveCount(1);
  await expect(page.locator('body > main + footer')).toHaveCount(1);
  await expect(footer.getByText('SK Visual Studio', { exact: true })).toBeVisible();
  await expect(footer.getByText('Your partner in business growth', { exact: true })).toBeVisible();
  const quick = footer.getByRole('navigation', { name: 'Quick links' });
  await expect(quick.getByRole('link')).toHaveText(quickLinks.map(({ label }) => label));
  for (const { label, href } of quickLinks)
    await expect(quick.getByRole('link', { name: label, exact: true })).toHaveAttribute(
      'href',
      href,
    );
  const catalogue = footer.getByRole('navigation', { name: 'Our services' });
  await expect(catalogue.getByRole('link')).toHaveText(services.map(({ name }) => name));
  for (const { id, name } of services)
    await expect(catalogue.getByRole('link', { name, exact: true })).toHaveAttribute(
      'href',
      serviceHref(id),
    );
  await expect(footer.getByRole('heading', { name: 'International partners' })).toBeVisible();
  await expect(footer.getByRole('link', { name: 'FinTaxTech Ltd' })).toHaveAttribute(
    'href',
    'https://fintaxtech.co.uk/',
  );
  const meeting = footer.getByRole('link', { name: 'Book a meeting', exact: true });
  await expect(meeting).toHaveAttribute('href', bookingHref);
  await expect(meeting).toHaveAttribute('target', '_blank');
  await expect(meeting).toHaveAttribute('rel', /noopener/);
  await expect(footer.getByRole('link', { name: 'Contact page', exact: true })).toHaveAttribute(
    'href',
    contactHref,
  );
  await expect(footer).not.toContainText('923144245331');
  await expect(footer).toContainText(`© ${new Date().getFullYear()} SK Visual Studio`);
  const legal = footer.getByRole('navigation', { name: 'Legal' });
  await expect(legal.getByRole('link')).toHaveText(['Privacy Policy', 'Cookie Policy', 'Terms']);
  for (const path of ['privacy-policy', 'cookie-policy', 'terms-and-conditions'])
    await expect(legal.locator('a[href="/' + path + '/"]')).toHaveCount(1);
  const social = footer.getByRole('navigation', { name: 'Social media' });
  await expect(social.getByRole('link')).toHaveCount(expectedSocialProfiles.length);
  for (const [platform, href] of expectedSocialProfiles) {
    const link = social.getByRole('link', { name: `SK Visual Studio on ${platform}`, exact: true });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
    const icon = link.locator('[aria-hidden="true"]');
    await expect(icon).toBeVisible();
    await expect(icon).toHaveCSS('mask-image', new RegExp(`${platform.toLowerCase()}[^/]*\\.svg`));
  }
}

test('the same footer links are usable on every major template without JavaScript', async ({
  browser,
  request,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 720 },
  });
  for (const route of [
    '/',
    '/services/',
    '/services/london/',
    '/services/branding-design/',
    '/services/branding-design/london/',
    '/packages/',
    '/blog/',
    '/blog/choose-brand-colours/',
    '/contact/',
  ]) {
    await page.goto(route);
    await expectFooter(page);
  }
  for (const href of [
    ...quickLinks.map(({ href }) => href),
    ...services.map(({ id }) => serviceHref(id)),
  ])
    expect((await request.get(href)).ok(), href).toBe(true);
  await page.getByRole('contentinfo').getByRole('link', { name: 'SEO & AI Search' }).click();
  await expect(page).toHaveURL('/services/seo-ai-search/');
  await page.close();
});

for (const width of [320, 639, 640, 768, 1023, 1024, 1280]) {
  test(`footer reflows and uses the approved theme mark at ${width}px`, async ({
    page,
    browserName,
  }) => {
    const option = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+' : '';
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/contact/');
    const footer = page.getByRole('contentinfo');
    const socialIcons = footer
      .getByRole('navigation', { name: 'Social media' })
      .locator('[aria-hidden="true"]');
    await expect(footer.locator('img:visible')).toHaveAttribute('src', /symbol-for-light/);
    const meeting = await footer.getByRole('link', { name: 'Book a meeting' }).boundingBox();
    const contact = await footer.getByRole('link', { name: 'Contact page' }).boundingBox();
    expect(contact.y).toBeGreaterThanOrEqual(meeting.y + meeting.height);
    expect(contact.x).toBeCloseTo(meeting.x, 0);
    for (const icon of await socialIcons.all()) {
      await expect(icon).toHaveCSS('background-color', 'rgb(23, 39, 61)');
      const link = icon.locator('..');
      const box = await link.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await expect(footer.locator('img:visible')).toHaveAttribute('src', /symbol-for-dark/);
    for (const icon of await socialIcons.all())
      await expect(icon).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole('button', { name: 'Dark mode' }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const links = footer
      .getByRole('link')
      .or(footer.getByRole('button', { name: 'Cookie settings' }));
    await links.nth(1).focus();
    await page.keyboard.press(option + 'Shift+Tab');
    for (const [index, link] of (await links.all()).entries()) {
      if (index > 0) await page.keyboard.press(option + 'Tab');
      await expect(link).toBeFocused();
      await expect(link).toHaveCSS('outline-style', 'solid');
      await expect(link).toBeInViewport();
    }
  });
}
