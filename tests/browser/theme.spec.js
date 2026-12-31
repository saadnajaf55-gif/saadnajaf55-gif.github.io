import { expect, test } from '@playwright/test';

function themeButton(page) {
  return page.getByRole('button', { name: 'Dark mode', exact: true });
}

async function expectTheme(page, dark) {
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', String(dark));
  await expect(page.locator('html')).toHaveCSS(
    'background-color',
    dark ? 'rgb(23, 39, 61)' : 'rgb(255, 255, 255)',
  );
}

test('the home page keeps a top-right theme button that shows the current theme', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const button = themeButton(page);
  const icon = button.locator('svg:visible');
  await expect(icon).toHaveAttribute('data-theme-icon', 'light');
  await button.click();
  await expect(icon).toHaveAttribute('data-theme-icon', 'dark');
  await button.click();
  await expect(icon).toHaveAttribute('data-theme-icon', 'light');

  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 720 });
    const box = await button.boundingBox();
    const right = width - box.x - box.width;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeLessThanOrEqual(32);
    expect(right).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(64);
  }
});

test('follows the system until clicked and remembers both choices', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expectTheme(page, true);
  await page.emulateMedia({ colorScheme: 'light' });
  await expectTheme(page, false);
  await themeButton(page).click();
  await expectTheme(page, true);
  await page.reload();
  await expectTheme(page, true);
  await themeButton(page).press('Space');
  await expectTheme(page, false);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectTheme(page, false);
  await page.reload();
  await expectTheme(page, false);
});

test('works with the keyboard when storage is blocked', async ({ page, browserName }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage disabled', 'SecurityError');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expectTheme(page, true);
  // macOS WebKit uses Option-Tab to include buttons in keyboard navigation.
  const useOption = browserName === 'webkit' && process.platform === 'darwin';
  const tab = useOption ? 'Alt+Tab' : 'Tab';
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Contact', exact: true })
    .focus();
  await page.keyboard.press(tab);
  await expect(themeButton(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expectTheme(page, false);
});

test('ignores an invalid saved theme', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sk-visual-studio:theme', 'invalid'));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expectTheme(page, true);
  await page.emulateMedia({ colorScheme: 'light' });
  await expectTheme(page, false);
});

test('revealing the theme control keeps the main content in place', async ({ page }) => {
  await page.goto('/');
  const control = themeButton(page);
  await expect(control).toBeVisible();
  const main = page.getByRole('main');
  const top = await main.evaluate((element) => element.getBoundingClientRect().top);
  await control.evaluate((button) => {
    button.hidden = true;
  });
  expect(await main.evaluate((element) => element.getBoundingClientRect().top)).toBe(top);
});
