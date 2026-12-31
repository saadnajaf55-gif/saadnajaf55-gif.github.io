import { expect, test } from '@playwright/test';

const heading = 'Simple pricing for growing businesses';
import { bookingHref } from '../../src/data/booking.js';
import { fillEnquiry, mockEnquiries, submitLabel } from './enquiry-helper.js';
const categoryNav = (page) => page.getByRole('navigation', { name: 'Package categories' });

test('the homepage features three Starter packages with direct, accessible links', async ({
  page,
  browser,
}) => {
  const names = ['Web Development', 'Digital Marketing & Social Media', 'All-in-One'];
  const ids = ['web-development', 'digital-marketing', 'all-in-one'];
  await page.goto('/');
  const preview = page.getByRole('region', { name: 'Get started with our packages' });
  const cards = preview.locator('[data-starter-preview]');
  await expect(cards).toHaveCount(3);
  for (const [index, card] of (await cards.all()).entries()) {
    await expect(card).toContainText(names[index]);
    await expect(card).toContainText('$99');
    await expect(card).toContainText('$249 + VAT');
    await expect(card.getByRole('link')).toHaveAttribute(
      'href',
      `/packages/#${ids[index]}-starter`,
    );
  }
  await expect(preview.getByRole('link', { name: 'View all packages' })).toHaveAttribute(
    'href',
    '/packages/',
  );
  for (const selected of [0, 1, 2]) {
    await page.goto('/');
    const card = cards.nth(selected).getByRole('link');
    await card.focus();
    await expect(card).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`/packages/#${ids[selected]}-starter`);
    await expect(categoryNav(page).getByRole('link', { name: names[selected] })).toHaveAttribute(
      'aria-current',
      'location',
    );
    await expect(page.locator(`#${ids[selected]}-starter`)).toBeInViewport();
  }
  const noJS = await browser.newPage({ javaScriptEnabled: false });
  await noJS.goto('/');
  await noJS.locator('[data-starter-preview]').nth(1).click();
  await expect(noJS.locator('#digital-marketing-starter')).toBeInViewport();
  await noJS.close();
});

test('service overviews list the entire catalogue and open the selected plan', async ({ page }) => {
  for (const route of ['/services/', '/services/london/']) {
    await page.goto(route);
    const cards = page.locator('[data-service-package]');
    await expect(cards).toHaveCount(10);
    await expect(cards.nth(7)).toContainText('$169');
    await cards.last().getByRole('link').click();
    await expect(page).toHaveURL('/packages/#all-in-one-elite');
    await expect(page.locator('#all-in-one-elite')).toBeInViewport();
  }
});

test('a service package card opens its exact plan from the card body or keyboard', async ({
  page,
}) => {
  for (const [width, colorScheme] of [
    [320, 'dark'],
    [1280, 'light'],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme });
    await page.goto('/services/branding-design/perth/');
    const card = page.locator('[data-service-package]').last();
    const link = card.getByRole('link');
    await expect(link).toHaveAttribute('href', '/packages/#all-in-one-elite');
    if (width === 320) {
      await link.focus();
      await expect(link).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter');
    } else {
      await card.hover();
      await expect(card).toHaveCSS('border-top-color', 'rgb(203, 84, 62)');
      await card.click();
    }
    await expect(page).toHaveURL('/packages/#all-in-one-elite');
    await expect(page.locator('#all-in-one-elite')).toBeInViewport();
  }
});

test('linked package and service cards use the coral hover cue and respect reduced motion', async ({
  page,
}) => {
  for (const colorScheme of ['light', 'dark']) {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
    await page.goto('/');
    for (const card of [
      page.locator('[data-starter-preview]').first(),
      page.locator('.linked-card').first(),
    ]) {
      await card.hover();
      await expect(card).toHaveCSS('border-top-color', 'rgb(203, 84, 62)');
      await expect(card).not.toHaveCSS('transform', 'none');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(card).toHaveCSS('transform', 'none');
      await expect(card).toHaveCSS('transition-duration', '0s');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  }
});

test('homepage service cards link to their matching service sections', async ({ page }) => {
  await page.goto('/');
  const services = page.getByRole('region', { name: 'How we help your business grow' });
  const card = services.getByRole('link', { name: /Social Media & Video/ });
  await expect(card).toHaveAttribute('href', '/services/social-media-video/');
  await card.click();
  await expect(page).toHaveURL('/services/social-media-video/');
});

test('all ten plans and their comparison are available with JavaScript disabled', async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 850 },
  });
  await page.goto('/packages/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
  await expect(page.locator('main p[data-answer]')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index, follow, max-image-preview:large',
  );
  await expect(categoryNav(page).getByRole('link')).toHaveText([
    'Web Development',
    'Digital Marketing & Social Media',
    'All-in-One',
  ]);
  for (const [id, prices, setup, first] of [
    ['web-development', [99, 179, 299], [249, 499, 999], [348, 678, 1298]],
    ['digital-marketing', [99, 179, 299], [249, 499, 999], [348, 678, 1298]],
    ['all-in-one', [99, 169, 299, 499], [249, 499, 999, 1499], [348, 668, 1298, 1998]],
  ]) {
    const section = page.locator(`#${id}`);
    const cards = section.locator('[data-package-card]');
    await expect(cards).toHaveCount(prices.length);
    for (const [index, card] of (await cards.all()).entries()) {
      await expect(card).toBeVisible();
      await expect(card.locator('[data-monthly]')).toHaveText(`$${prices[index]}`);
      await expect(card.locator('[data-setup]')).toHaveText(
        `$${setup[index].toLocaleString('en-US')} + VAT`,
      );
      await expect(card.getByText('Cancel anytime', { exact: true })).toBeVisible();
      const enquiry = card.getByRole('link', { name: /Get started/ });
      const plan = await card.locator('h3').getAttribute('id');
      await expect(enquiry).toHaveAttribute('href', '/contact/?package=' + plan + '#contact');
      await expect(card.getByRole('link', { name: /Compare/ })).toHaveAttribute(
        'href',
        `#${id}-comparison`,
      );
    }
    await expect(cards.getByText('Recommended', { exact: true })).toHaveCount(1);
    const table = section.getByRole('table');
    const initial = table.getByRole('row', { name: /First payment/ });
    for (const value of first)
      await expect(
        initial.getByText(`$${value.toLocaleString('en-US')} + VAT`, { exact: true }),
      ).toBeVisible();
    for (const feature of [
      'Search Engine Optimisation (SEO)',
      'Answer Engine Optimisation (AEO)',
      'Generative Engine Optimisation (GEO)',
    ]) {
      const row = table.getByRole('row', {
        name: new RegExp(feature.replace(/[()]/g, '\\$&'), 'i'),
      });
      await expect(row.getByRole('cell').first().locator('.sr-only')).toHaveText('Not included');
    }
  }
  const generic = new URL(
    await page.getByRole('main').getByRole('link', { name: 'Book a meeting' }).getAttribute('href'),
  );
  expect(generic.href).toBe(bookingHref);
  await page.close();
});

test('package enquiry saves plan details and offers an optional prefilled chat', async ({
  page,
}) => {
  const submissions = await mockEnquiries(page);
  await page.goto('/packages/#all-in-one-elite');
  const trigger = page.locator('[data-package-cta=all-in-one-elite]');
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Enquire about a package' });
  const summary =
    'All-in-One Elite package at $499 per month + VAT, with a one-time setup fee of $1,499 + VAT';
  await expect(dialog).toContainText(summary);
  await expect(dialog.getByLabel('Name', { exact: true })).toBeFocused();
  const form = await fillEnquiry(page);
  await form.getByRole('button', { name: submitLabel }).click();
  const result = page.getByRole('dialog', { name: 'Enquiry received' });
  await expect(result).toBeVisible();
  expect(submissions).toHaveLength(1);
  expect(submissions[0].message).toBe(summary + '\n\nA website for my café.');
  expect(page.context().pages()).toHaveLength(1);
  const link = result.getByRole('link', { name: 'Continue on WhatsApp' });
  const url = new URL(await link.getAttribute('href'));
  expect(url.origin + url.pathname).toBe(bookingHref);
  const draft = url.searchParams.get('text');
  expect(draft).toContain(summary);
  expect(draft).toContain('SK-1042');
  expect(draft).not.toMatch(/Alex|example.com|123 456|café/);
  await expect(result.getByLabel('Your WhatsApp message')).toHaveValue(draft);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.locator('[data-package-cta=all-in-one-essential]').click();
  await expect(dialog).toContainText('$169 per month');
  await expect(dialog.getByLabel('Short message')).toHaveValue('');
  await expect(dialog.getByRole('button', { name: submitLabel })).toBeEnabled();
});

test('a direct package contact link carries only a recognised catalogue selection', async ({
  page,
}) => {
  await page.goto('/contact/?package=web-development-premium#contact');
  await expect(page.locator('[data-package-summary]')).toContainText('Web Development Premium');
  await page.goto('/contact/?package=unknown#contact');
  await expect(page.locator('[data-package-summary]')).toBeHidden();
});

test('categories switch with keyboard, support deep links and browser history', async ({
  page,
}) => {
  await page.goto('/packages/');
  const nav = categoryNav(page);
  const all = nav.getByRole('link', { name: 'All-in-One' });
  const web = nav.getByRole('link', { name: 'Web Development' });
  await expect(all).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#web-development')).toBeHidden();
  await web.focus();
  await expect(web).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#web-development$/);
  await expect(web).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#web-development')).toBeVisible();
  await expect(page.locator('#all-in-one')).toBeHidden();
  await page.goBack();
  await expect(all).toHaveAttribute('aria-current', 'location');
  await page.goForward();
  await expect(web).toHaveAttribute('aria-current', 'location');
  await page.goto('/packages/#digital-marketing-comparison');
  await expect(nav.getByRole('link', { name: 'Digital Marketing & Social Media' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  const faq = page.getByText('Can I cancel anytime?', { exact: true });
  await faq.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByText('Yes. There is no minimum commitment or cancellation charge.', { exact: false }),
  ).toBeVisible();
});

test('the mobile feature comparison scrolls by keyboard while row labels stay visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/packages/');
  await page
    .locator('#all-in-one [data-package-card]')
    .first()
    .getByRole('link', { name: /Compare/ })
    .click();
  await expect(page).toHaveURL(/#all-in-one-comparison$/);
  const region = page.getByRole('region', { name: /Compare our packages — All-in-One/ });
  await page.keyboard.press('Tab');
  await expect(region).toBeFocused();
  await expect(region).toHaveCSS('outline-style', 'solid');
  const column = region.getByRole('columnheader', { name: 'Feature', exact: true });
  const before = await column.evaluate((el) => el.getBoundingClientRect().left);
  // WebKit can drop a key pressed while the jump to the table is still settling.
  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    await expect
      .poll(() => region.evaluate((el) => el.scrollLeft), { timeout: 500 })
      .toBeGreaterThan(0);
  }).toPass({ timeout: 5000 });
  const after = await column.evaluate((el) => el.getBoundingClientRect().left);
  expect(Math.abs(before - after)).toBeLessThan(1);
  await region.evaluate((el) => {
    el.scrollTop = 250;
    el.scrollLeft = 100;
  });
  await expect
    .poll(() =>
      column.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2),
        );
      }),
    )
    .toBe(true);
});

for (const width of [320, 700, 960, 1280]) {
  test(`pricing cards and comparison reflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/packages/');
      for (const link of await categoryNav(page).getByRole('link').all()) {
        await link.click();
        const fits = await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        );
        expect(fits).toBe(true);
        const cards = await page.locator('[data-package-card]:visible').evaluateAll((items) =>
          items.map((item) => ({
            top: item.getBoundingClientRect().top,
            height: item.getBoundingClientRect().height,
            button: item.querySelector('[data-package-cta]')?.getBoundingClientRect().bottom,
          })),
        );
        for (const card of cards)
          for (const other of cards.filter((other) => Math.abs(other.top - card.top) < 1)) {
            expect(Math.abs(card.height - other.height)).toBeLessThan(1);
            expect(Math.abs(card.button - other.button)).toBeLessThan(1);
          }
      }
    }
  });
}
