import { expect, test } from '@playwright/test';

const buttonStyle = (link) =>
  link.evaluate((element) => {
    const { borderRadius, fontSize, fontWeight, paddingLeft, paddingRight, minHeight } =
      getComputedStyle(element);
    return { borderRadius, fontSize, fontWeight, paddingLeft, paddingRight, minHeight };
  });

test('every booking action shares one label and one button style', async ({ page }) => {
  let expected;
  for (const [route, count] of [
    ['/', 2],
    ['/services/', 2],
    ['/services/london/', 2],
    ['/services/branding-design/', 3],
    ['/packages/', 2],
    ['/blog/', 2],
    ['/blog/choose-brand-colours/', 2],
    ['/contact/', 1],
  ]) {
    await page.goto(route);
    const buttons = page.locator('[data-booking-trigger]');
    await expect(buttons).toHaveText(Array(count).fill('Book a meeting'));
    await expect(buttons.locator('svg')).toHaveCount(0);
    for (const button of await buttons.all()) {
      const style = await buttonStyle(button);
      expected ??= style;
      expect(style, route).toEqual(expected);
    }
  }
});

test('headings use one size on the page and one inside panels', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const route of [
    '/',
    '/services/',
    '/services/london/',
    '/services/branding-design/london/',
    '/packages/',
    '/contact/',
    '/blog/choose-brand-colours/',
    '/privacy-policy/',
  ]) {
    await page.goto(route);
    for (const [selector, size] of [
      ['main .heading-section', '30px'],
      ['main .heading-panel', '24px'],
    ])
      for (const heading of await page.locator(selector).all())
        await expect(heading, route).toHaveCSS('font-size', size);
    const sizes = await page
      .locator('main section > h2, main article > h2, .article-body h2')
      .evaluateAll((items) =>
        items
          .filter((item) => !item.classList.contains('sr-only') && item.offsetWidth)
          .map((item) => getComputedStyle(item).fontSize),
      );
    // Contact details and city or state lists use the smaller 20px label size.
    for (const size of sizes) expect(['30px', '24px', '20px'], route).toContain(size);
  }
});

for (const [colorScheme, background, color] of [
  ['light', 'rgb(23, 39, 61)', 'rgb(255, 255, 255)'],
  ['dark', 'rgb(255, 255, 255)', 'rgb(23, 39, 61)'],
]) {
  test(`the selected package tab stands out in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/packages/');
    const tabs = page.getByRole('navigation', { name: 'Package categories' });
    for (const name of ['All-in-One', 'Web Development']) {
      await tabs.getByRole('link', { name, exact: true }).click();
      const selected = tabs.locator('[aria-current="location"]');
      await expect(selected).toHaveText(name);
      await expect(selected).toHaveCSS('background-color', background);
      await expect(selected).toHaveCSS('color', color);
    }
  });
}

test('what we help with reads as a list, not as linked cards', async ({ page }) => {
  await page.goto('/services/branding-design/');
  const items = page.getByRole('region', { name: 'What we can help with' }).getByRole('listitem');
  await expect(items).toHaveCount(4);
  for (const item of await items.all()) await expect(item).toHaveCSS('border-top-width', '0px');
});

test('the comparison hint matches how the table scrolls', async ({ page }) => {
  await page.goto('/packages/');
  const sideways = page.getByText('Scroll sideways inside the table to see every package.');
  const down = page.getByText('Scroll inside the table to see every feature.');
  for (const [width, overflows] of [
    [375, true],
    [640, true],
    [704, false],
    [768, false],
    [1280, false],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const region = page.locator('.package-comparison:visible');
    const scroll = await region.evaluate((element) => ({
      x: element.scrollWidth > element.clientWidth + 1,
      y: element.scrollHeight > element.clientHeight + 1,
    }));
    expect(scroll.x, `${width}px`).toBe(overflows);
    if (overflows) await expect(sideways.locator('visible=true')).toHaveCount(1);
    else {
      expect(scroll.y).toBe(true);
      await expect(down.locator('visible=true')).toHaveCount(1);
      await expect(sideways.locator('visible=true')).toHaveCount(0);
    }
  }
});

test('the topics label lines up with its tags', async ({ page }) => {
  await page.goto('/blog/choose-brand-colours/');
  const middle = async (locator) => {
    const box = await locator.boundingBox();
    return box.y + box.height / 2;
  };
  const label = await middle(page.getByText('Topics', { exact: true }));
  const tag = await middle(page.locator('[data-article-tag]').first());
  expect(Math.abs(label - tag)).toBeLessThan(1.5);
});

test('US and UK pages use one spelling and natural country names', async ({ page }) => {
  for (const route of ['/services/', '/services/uk/', '/services/branding-design/usa/']) {
    await page.goto(route);
    const text = await page.getByRole('main').innerText();
    expect(text, route).not.toMatch(/inquir/i);
    expect(text, route).not.toMatch(/\bin (USA|UK)\b/);
    expect(text, route).not.toMatch(/\bthe the\b/);
    await expect(page).toHaveTitle(/ in the (USA|UK) \|/);
  }
});
