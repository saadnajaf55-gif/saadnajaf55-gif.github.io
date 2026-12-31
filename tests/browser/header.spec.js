import { expect, test } from '@playwright/test';

const labels = ['Services', 'Packages', 'Blog', 'Contact'];
const menu = (page) => page.getByRole('button', { name: 'Menu', exact: true });
const home = (page) => page.getByRole('link', { name: 'SK Visual Studio', exact: true });
const nav = (page) => page.getByRole('navigation', { name: 'Main' });

for (const width of [320, 390, 768, 831, 832, 1366]) {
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
    if (width < 832) {
      await expect(nav(page)).toBeHidden();
      await menu(page).click();
      await expect(menu(page)).toHaveAttribute('aria-expanded', 'true');
    } else {
      await expect(menu(page)).toBeHidden();
      const name = await page.locator('[data-brand-name]').boundingBox();
      const links = await nav(page).boundingBox();
      expect(links.x - (name.x + name.width)).toBeGreaterThanOrEqual(24);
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
  await nav(page).getByRole('link', { name: 'Services', exact: true }).focus();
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
  for (const [label, heading] of [
    ['Services', 'Digital marketing services for businesses in the USA'],
    ['Packages', 'Simple pricing for growing businesses'],
    ['Blog', 'Blog'],
    ['Contact', 'Contact SK Visual Studio'],
  ]) {
    await nav(page).getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL('/' + label.toLowerCase() + '/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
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

test('the studio name folds into SKVS and the loop can be paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const link = home(page);
  const name = page.locator('[data-brand-name]');
  await expect(name).toBeVisible();
  const pause = page.getByRole('button', { name: 'Pause logo animation' });
  await expect(pause).toHaveAttribute('aria-pressed', 'false');
  await expect(pause).toHaveCSS('opacity', '0');

  const sizes = await name.evaluate((element) => {
    const animations = element.getAnimations({ subtree: true });
    const parts = [...element.querySelectorAll('[data-fold]')];
    if (
      !animations.length ||
      animations.some(({ effect }) => effect.getTiming().iterations !== Infinity)
    )
      throw new Error('Expected an infinite wordmark loop');
    const width = () => parts.reduce((sum, part) => sum + part.getBoundingClientRect().width, 0);
    const nav = document.querySelector('#theme-toggle');
    const start = nav.getBoundingClientRect().x;
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }
    const expanded = width();
    for (const animation of animations)
      animation.currentTime = animation.effect.getTiming().duration * 0.55;
    return { expanded, collapsed: width(), start, end: nav.getBoundingClientRect().x };
  });
  expect(sizes.expanded).toBeGreaterThan(0);
  expect(sizes.collapsed).toBe(0);
  expect(sizes.start).toBe(sizes.end);
  await pause.press('Space');
  await expect(pause).toHaveCSS('opacity', '1');
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => name.evaluate((node) => node.getAnimations({ subtree: true }).length))
    .toBe(0);
  await expect(link).toHaveAccessibleName('SK Visual Studio');
  await pause.press('Space');
  await expect(pause).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pause).toBeHidden();
  await expect(name).toBeVisible();
  await expect
    .poll(() => name.evaluate((node) => node.getAnimations({ subtree: true }).length))
    .toBe(0);
});
