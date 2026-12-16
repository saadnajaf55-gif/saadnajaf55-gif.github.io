import { expect, test } from '@playwright/test';

const labels = ['Services', 'Packages', 'Blog', 'Contact'];
const menu = (page) => page.getByRole('button', { name: 'Menu', exact: true });
const home = (page) => page.getByRole('link', { name: 'SK Visual Studio', exact: true });
const nav = (page) => page.getByRole('navigation', { name: 'Main' });

for (const width of [320, 390, 768, 1366]) {
  test(`header at ${width}px uses the approved mark for each theme`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(home(page)).toHaveAttribute('href', '/');
    const mark = home(page).locator('img:visible');
    await expect(mark).toHaveAttribute('src', /symbol-for-light/);
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    const box = await mark.boundingBox();
    expect(box.x).toBeLessThan(width / 4);
    expect(box.width).toBeGreaterThanOrEqual(40);
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await expect(mark).toHaveAttribute('src', /symbol-for-dark/);
    await expect(mark).toHaveJSProperty('complete', true);
    expect(await mark.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await mark.boundingBox()).toEqual(box);
    if (width < 768) {
      await expect(nav(page)).toBeHidden();
      await menu(page).click();
      await expect(menu(page)).toHaveAttribute('aria-expanded', 'true');
    } else {
      await expect(menu(page)).toBeHidden();
    }
    await expect(nav(page).getByRole('link')).toHaveText(labels);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('mobile menu supports keyboard dismissal, outside click and resize', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await menu(page).press('Enter');
  await expect(nav(page)).toBeVisible();
  await nav(page).getByText('Services').focus();
  await page.keyboard.press('Escape');
  await expect(menu(page)).toBeFocused();
  await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
  await menu(page).click();
  await page.mouse.click(150, 550);
  await expect(nav(page)).toBeHidden();
  await menu(page).click();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(menu(page)).toBeHidden();
  // Let WebKit dispatch the media query change before crossing the breakpoint again.
  await expect(page.locator('[aria-controls="main-navigation"]')).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(nav(page)).toBeHidden();
  await menu(page).click();
  await nav(page).getByText('Blog').click();
  await expect(page).toHaveURL('/blog/');
  await expect(nav(page)).toBeHidden();
});

test('every menu link opens its section and the symbol returns home', async ({ page }) => {
  await page.goto('/');
  for (const label of labels) {
    await nav(page).getByText(label).click();
    await expect(page).toHaveURL('/' + label.toLowerCase() + '/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(label);
    await expect(nav(page).locator('[aria-current="page"]')).toHaveText(label);
  }
  await home(page).click();
  await expect(page).toHaveURL('/');
});

test.describe('without scripting', () => {
  test.use({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 640 },
    colorScheme: 'dark',
  });
  test('all four links remain available on mobile', async ({ page }) => {
    await page.goto('/');
    await expect(nav(page)).toBeVisible();
    await expect(nav(page).getByRole('link')).toHaveText(labels);
    await expect(home(page).locator('img:visible')).toHaveAttribute('src', /symbol-for-dark/);
  });
});
