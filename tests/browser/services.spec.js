import { expect, test } from '@playwright/test';
import { load } from 'cheerio';

const pageTitle = 'Digital marketing services for businesses in the USA';
const intro =
  'SK Visual Studio helps businesses in the USA attract customers through branding, websites, search, social media and paid advertising that support enquiries, bookings and sales.';
const previewTitle = 'How we help your business grow';
const categories = [
  [
    'Branding & Design',
    'Build a brand customers recognise, from your shop signage and packaging to your social posts.',
  ],
  [
    'Social Media & Video',
    'Show what makes your business worth visiting with posts and short videos that give people a reason to get in touch.',
  ],
  [
    'Websites & Online Shops',
    'Make it easy for customers to browse your services, book an appointment or place an order from their phone.',
  ],
  [
    'Paid Advertising',
    'Reach people in the areas you serve with campaigns designed to bring in enquiries, bookings or orders.',
  ],
  [
    'Local Marketing',
    'Help nearby customers find you in search and on maps, check your opening hours and contact you on WhatsApp.',
  ],
  [
    'SEO & AI Search',
    'Help customers find you with search engine optimisation (SEO), get answers with answer engine optimisation (AEO) and discover your services through generative engine optimisation (GEO).',
  ],
];
const searchDetails = [
  [
    'Search Engine Optimisation (SEO)',
    'Help customers find you on Google Search and Maps when they’re looking for businesses like yours nearby.',
  ],
  [
    'Answer Engine Optimisation (AEO)',
    'Make common questions about prices, opening hours and booking easy to answer so customers can decide whether to visit, call or book.',
  ],
  [
    'Generative Engine Optimisation (GEO)',
    'Give AI search tools clear, accurate information about what you offer and where you operate, so they can better describe your business to potential customers.',
  ],
];

test.use({ javaScriptEnabled: false });

test('each country lists at least twenty cities, with separate US state pages', async ({
  page,
}) => {
  const markets = [
    ['/', 'the USA', 'Oklahoma City'],
    ['/uk/', 'the UK', 'Glasgow'],
    ['/canada/', 'Canada', 'Barrie'],
    ['/australia/', 'Australia', 'Albury–Wodonga'],
    ['/pakistan/', 'Pakistan', 'Okara'],
  ];

  for (const [path, country, city] of markets) {
    await page.goto(`/services${path}`);
    const cities = page.getByRole('navigation', { name: `Cities in ${country}`, exact: true });
    expect(await cities.getByRole('link').count()).toBeGreaterThanOrEqual(20);
    await expect(cities.getByRole('link', { name: city, exact: true })).toBeVisible();
  }

  for (const [state, city] of [
    ['California', 'Los Angeles'],
    ['Florida', 'Jacksonville'],
  ]) {
    await page.goto('/services/');
    const regions = page.getByRole('navigation', { name: 'States in the USA' });
    await regions.getByText('Browse all 50 states').click();
    await regions.getByRole('link', { name: state, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/services/${state.toLowerCase()}/$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      `Digital marketing services for businesses in ${state}`,
    );
    await expect(
      page.getByRole('region', { name: `Cities in ${state}` }).getByRole('link', { name: city }),
    ).toBeVisible();
    await expect(page.locator('head link[hreflang]')).toHaveCount(0);
  }
});

test('all fifty state pages list major cities and preserve existing city routes', async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  await page.goto('/services/');
  const states = page.getByRole('navigation', { name: 'States in the USA' });
  await states.getByText('Browse all 50 states').click();
  const links = states.getByRole('link');
  await expect(links).toHaveCount(50);
  const statePaths = await links.evaluateAll((anchors) =>
    anchors.map((anchor) => anchor.getAttribute('href')),
  );
  expect(new Set(statePaths).size).toBe(50);

  for (const statePath of statePaths) {
    const response = await request.get(statePath);
    expect(response.status(), statePath).toBe(200);
    const $ = load(await response.text());
    expect($('main h1').text(), statePath).toContain(
      'Digital marketing services for businesses in ',
    );
    expect(
      $('section[aria-labelledby="services-cities"] > ul > li').length,
      statePath,
    ).toBeGreaterThanOrEqual(5);
  }

  await states.getByRole('link', { name: 'New York State', exact: true }).click();
  await expect(page).toHaveURL(/\/services\/new-york-state\/$/);
  const newYorkCities = page.getByRole('region', { name: 'Cities in New York State' });
  const newYork = newYorkCities.getByRole('link', { name: 'New York', exact: true });
  await expect(newYork).toHaveAttribute('href', '/services/new-york/');
  await expect(newYorkCities.getByRole('listitem').filter({ hasText: 'Buffalo' })).toBeVisible();
  await expect(newYorkCities.getByRole('link', { name: 'Buffalo' })).toHaveCount(0);
  await newYork.click();
  await expect(page).toHaveURL(/\/services\/new-york\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Digital marketing services for businesses in New York',
  );
});

test('the Services destination presents six categories and an indexable answer', async ({
  page,
}) => {
  await page.goto('/services/');
  const main = page.getByRole('main');
  await expect(page).toHaveTitle('Digital marketing services in the USA | SK Visual Studio');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', intro);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index, follow, max-image-preview:large',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText([pageTitle]);
  await expect(main.locator('p[data-answer]')).toHaveText(intro);
  await expect(main.locator('p[data-answer]')).toBeVisible();
  const cards = main.getByRole('list').first().locator(':scope > li');
  await expect(cards).toHaveCount(6);
  await expect(cards.getByRole('heading', { level: 2 })).toHaveText(
    categories.map(([name]) => name),
  );
  await expect(cards.locator(':scope > p')).toHaveText(categories.map(([, copy]) => copy));
  await expect(cards.last().locator('h2 abbr')).toHaveAttribute(
    'title',
    'Search Engine Optimisation & Artificial Intelligence Search',
  );
  await expect(cards.last().getByRole('list')).toHaveCount(0);
  const details = main.getByRole('region', { name: 'How SEO, AEO and GEO work' });
  await expect(details.getByRole('heading', { level: 3 })).toHaveText(
    searchDetails.map(([name]) => name),
  );
  await expect(details.getByRole('listitem').locator('p')).toHaveText(
    searchDetails.map(([, copy]) => copy),
  );
  for (const item of await details.getByRole('listitem').all()) {
    await expect(item).toBeVisible();
  }
});

test('country and city links lead to local services without JavaScript', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/services/');
  await page.getByRole('link', { name: 'View service locations' }).click();
  await expect(page).toHaveURL(/#services-countries$/);
  const markets = page.getByRole('navigation', { name: 'Services by country' });
  await expect(markets.getByRole('link')).toHaveText([
    'USA',
    'UK',
    'Canada',
    'Australia',
    'Pakistan',
  ]);
  const usa = markets.getByRole('link', { name: 'USA' });
  const uk = markets.getByRole('link', { name: 'UK' });
  await expect(usa).toHaveAttribute('aria-current', 'page');
  await usa.focus();
  await page.keyboard.press(
    browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
  );
  await expect(uk).toBeFocused();
  await expect(uk).toBeInViewport();
  await expect(uk).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/services\/uk\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Digital marketing services for businesses in the UK',
  );
  const london = page.getByRole('link', { name: 'London', exact: true });
  await expect(london).toHaveAttribute('href', '/services/london/');
  await london.click();
  await expect(page).toHaveURL(/\/services\/london\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Digital marketing services for businesses in London',
  );
  await expect(
    page.getByRole('heading', { name: 'Turn local searches into visits' }),
  ).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Book a meeting', exact: true }),
  ).toHaveAttribute('href', 'https://wa.me/447884594929');
});

test('the homepage renders the three service highlights after the hero', async ({ page }) => {
  await page.goto('/');
  const preview = page.getByRole('region', { name: previewTitle });
  await expect(page.locator('main > section > h2')).toHaveText([
    previewTitle,
    'Get started with our packages',
  ]);
  await expect(preview.getByRole('heading', { level: 3 })).toHaveText(
    categories.slice(1, 4).map(([name]) => name),
  );
  await expect(preview.getByRole('listitem').locator('p')).toHaveText(
    categories.slice(1, 4).map(([, copy]) => copy),
  );
  await expect(
    page.locator('main > section + section').first().getByRole('heading', { level: 2 }),
  ).toHaveText(previewTitle);
});

for (const width of [320, 850, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`the service cards reflow and the preview link works at ${width}px in ${colorScheme}`, async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      const preview = page.getByRole('region', { name: previewTitle });
      const link = preview.getByRole('link', { name: 'View all services', exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', '/services/');
      await expectCardsToFit(preview.getByRole('listitem'), 3);

      await preview.getByRole('link', { name: 'Paid Advertising' }).focus();
      const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
      await page.keyboard.press(tab);
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
      await expect(link).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/services\/$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(pageTitle);
      const cards = page.getByRole('main').getByRole('list').first().locator(':scope > li');
      await expectCardsToFit(cards, 6);
      const sizes = await cards.evaluateAll((items) =>
        items.map((item) => {
          const { width, height } = item.getBoundingClientRect();
          return { width, height };
        }),
      );
      for (const size of sizes) {
        expect(Math.abs(size.width - sizes[0].width)).toBeLessThan(1);
        // Stacked cards on phones fit their own text instead of matching the tallest card.
        if (width >= 640) expect(Math.abs(size.height - sizes[0].height)).toBeLessThan(1);
      }
      const details = page.getByRole('region', { name: 'How SEO, AEO and GEO work' });
      await expectCardsToFit(details.getByRole('listitem'), 3);
    });
  }
}

async function expectCardsToFit(cards, count) {
  await expect(cards).toHaveCount(count);
  const fits = await cards.evaluateAll((items) => {
    const viewport = document.documentElement;
    return (
      viewport.scrollWidth === viewport.clientWidth &&
      items.every((item) => {
        const box = item.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(item);
        return (
          box.left >= 0 &&
          box.right <= viewport.clientWidth &&
          [...range.getClientRects()].every(
            (line) => line.left >= box.left && line.right <= box.right,
          )
        );
      })
    );
  });
  expect(fits).toBe(true);
}
