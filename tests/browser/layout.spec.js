import { expect, test } from '@playwright/test';

/** Each row of a card grid must reach the right edge, so no card is left alone beside a gap. */
async function expectFullRows(list) {
  const gaps = await list.evaluate((element) => {
    const right = element.getBoundingClientRect().right;
    const rows = new Map();
    for (const item of element.children) {
      const box = item.getBoundingClientRect();
      const top = Math.round(box.top);
      rows.set(top, Math.max(rows.get(top) ?? 0, box.right));
    }
    return [...rows.values()].map((edge) => Math.abs(right - edge));
  });
  expect(gaps.length).toBeGreaterThan(0);
  for (const gap of gaps) expect(gap).toBeLessThan(2);
}

for (const width of [320, 640, 768, 1023, 1024, 1183, 1184, 1440]) {
  test(`card rows are filled without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const noOverflow = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.goto('/');
    for (const name of ['How we help your business grow', 'Get started with our packages'])
      await expectFullRows(page.getByRole('region', { name }).getByRole('list').first());
    await noOverflow();

    for (const path of ['', 'london/', 'branding-design/', 'paid-advertising/', 'seo-ai-search/']) {
      await page.goto('/services/' + path);
      const groups = page.locator('[data-service-package-group]');
      expect(await groups.count()).toBeGreaterThan(1);
      for (const group of await groups.all()) await expectFullRows(group.locator(':scope > ul'));
      await noOverflow();
    }

    await page.goto('/blog/choose-brand-colours/');
    await expectFullRows(
      page.getByRole('region', { name: 'Related articles' }).getByRole('list').first(),
    );
    await noOverflow();
  });
}

test('packages are grouped under their category with a full link name', async ({ page }) => {
  await page.goto('/services/');
  const region = page.getByRole('region', { name: 'Our packages' });
  await expect(region.getByRole('heading', { level: 3 })).toHaveText([
    'Web Development',
    'Digital Marketing & Social Media',
    'All-in-One',
  ]);
  await expect(region.getByRole('heading', { level: 4 })).toHaveCount(10);
  await expect(
    region.getByRole('link', { name: 'View package — All-in-One Elite' }),
  ).toHaveAttribute('href', '/packages/#all-in-one-elite');
});

test('service cards fit their own text on phones', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/services/');
  const cards = page.getByRole('main').getByRole('list').first().locator(':scope > li');
  await expect(cards).toHaveCount(6);
  for (const card of await cards.all()) {
    const blank = await card.evaluate(
      (element) =>
        element.getBoundingClientRect().bottom -
        element.querySelector('p').getBoundingClientRect().bottom,
    );
    expect(blank).toBeLessThan(32);
  }
});

test('footer link lists share a row on phones', async ({ page }) => {
  for (const width of [320, 375, 639]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/contact/');
    const footer = page.getByRole('contentinfo');
    const quick = await footer.getByRole('navigation', { name: 'Quick links' }).boundingBox();
    const services = await footer.getByRole('navigation', { name: 'Our services' }).boundingBox();
    expect(services.y).toBeCloseTo(quick.y, 0);
    expect(services.x).toBeGreaterThanOrEqual(quick.x + quick.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('the US states list is collapsed, opens by keyboard and opens from a state page', async ({
  page,
}) => {
  await page.goto('/services/');
  const states = page.getByRole('navigation', { name: 'States in the USA' });
  const toggle = states.getByText('Browse all 50 states');
  await expect(states.getByRole('link')).toHaveCount(0);
  await expect(states.locator('a')).toHaveCount(50);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(states.getByRole('link')).toHaveCount(50);
  await page.goto('/services/texas/');
  await page.getByRole('link', { name: 'View all US states' }).click();
  await expect(page).toHaveURL('/services/#services-regions');
  await expect(states.getByRole('link', { name: 'Texas', exact: true })).toBeVisible();
});

test('the Contact page lines up with the header on wide screens', async ({ page }) => {
  for (const width of [1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/contact/');
    const contact = await page.getByRole('heading', { level: 1 }).boundingBox();
    await page.goto('/services/');
    const services = await page.getByRole('heading', { level: 1 }).boundingBox();
    expect(contact.x).toBeCloseTo(services.x, 0);
  }
});
