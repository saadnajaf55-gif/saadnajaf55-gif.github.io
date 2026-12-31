import { expect, test } from '@playwright/test';

const bookingLabel = 'Book a meeting';
const bookingUrl = 'https://wa.me/447884594929';

test('server-rendered hero shows the video still and WhatsApp booking link', async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 850 },
  });
  const [stillResponse] = await Promise.all([
    page.waitForResponse((response) => /salon-finish.*\.webp$/.test(response.url())),
    page.goto('/'),
  ]);
  expect(stillResponse.ok()).toBe(true);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your partner in business growth',
  );
  await expect(page.locator('[data-answer]')).toHaveText(
    'SK Visual Studio is a digital marketing agency helping small businesses grow across the United States, United Kingdom, Canada, Australia and Pakistan.',
  );
  await expect(page.getByText('Packages from $99/month + VAT')).toBeVisible();
  await expect(page.getByText('One-time setup fee from $249 + VAT.')).toBeVisible();
  const booking = page.getByRole('main').getByRole('link', { name: bookingLabel, exact: true });
  await expect(booking).toBeVisible();
  await expect(booking).toHaveAttribute('href', bookingUrl);
  await expect(booking).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', { name: 'Explore our packages' })).toHaveAttribute(
    'href',
    '/packages/',
  );
  await expect(page.getByText('Example campaign')).toBeVisible();
  await expect(page.locator('[data-video-still]')).toBeVisible();
  await expect(page.locator('[data-laptop]')).toBeHidden();
  await expect(page.locator('video')).not.toHaveAttribute('src');
  await page.close();
});

for (const colorScheme of ['light', 'dark']) {
  test(`WhatsApp booking fits and works with the keyboard at 320px in ${colorScheme} mode`, async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page
      .context()
      .route(bookingUrl, (route) => route.fulfill({ body: 'Booking link reached' }));
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const booking = page.getByRole('main').getByRole('link', { name: bookingLabel, exact: true });
    const packages = page.getByRole('link', { name: 'Explore our packages' });
    await expect(booking).toHaveAttribute('href', bookingUrl);
    await booking.hover();
    await expect(booking).toHaveCSS('cursor', 'pointer');
    await expect(booking).toHaveCSS('text-decoration-line', 'none');

    async function checkFit() {
      const fits = await booking.evaluate((link) => {
        const box = link.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(link);
        return (
          document.documentElement.scrollWidth === innerWidth &&
          [...range.getClientRects()].every(
            (line) =>
              line.left >= box.left &&
              line.right <= box.right &&
              line.top >= box.top &&
              line.bottom <= box.bottom,
          )
        );
      });
      expect(fits).toBe(true);
    }

    await checkFit();
    await page.addStyleTag({
      content: '.button-primary { letter-spacing: 0.12em; word-spacing: 0.16em; }',
    });
    await checkFit();

    await packages.focus();
    const tabBack =
      browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Shift+Tab' : 'Shift+Tab';
    await page.keyboard.press(tabBack);
    await expect(booking).toBeFocused();
    await expect(booking).toHaveCSS('outline-style', 'solid');
    const homepage = page.url();
    await (colorScheme === 'light' ? booking.click() : page.keyboard.press('Enter'));
    const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Name', { exact: true })).toBeFocused();
    await expect(page).toHaveURL(homepage);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(booking).toBeFocused();
  });
}

for (const [width, colorScheme] of [
  [320, 'light'],
  [768, 'dark'],
  [1280, 'light'],
]) {
  test(`campaign formats stay in place at ${width}px in ${colorScheme} mode`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const button = (name) => page.getByRole('button', { name, exact: true });
    const frames = page.locator('[data-campaign-frame]');
    const controls = page.getByRole('group', { name: 'Campaign format' });
    await expect(controls.getByRole('button')).toHaveText(['Video', 'Graphic', 'Website']);
    await expect(button('Video')).toHaveAttribute('aria-pressed', 'true');
    await expect(frames.locator('[data-video-still]')).toBeVisible();
    const cta = page.getByRole('link', { name: 'Explore our packages' });
    const position = () =>
      cta.evaluate((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height];
      });
    const initial = await position();
    const stage = await frames.boundingBox();
    for (const name of ['Website', 'Graphic', 'Video', 'Website']) {
      await button(name).press('Space');
      await expect(button(name)).toHaveAttribute('aria-pressed', 'true');
      await expect(button(name)).toBeFocused();
      await expect(frames.locator(`[data-format="${name.toLowerCase()}"]`)).toBeVisible();
      if (name === 'Website') {
        const laptop = frames.locator('[data-laptop]');
        await expect(laptop.getByText('Haircuts & styling', { exact: true })).toBeVisible();
        await expect(laptop.locator('mark')).toHaveText('& styling');
        await expect(laptop.getByText('Lahore, Pakistan', { exact: true })).toBeVisible();
        await expect(laptop.getByText('Book an appointment')).toBeVisible();
        await expect(laptop.locator('[data-laptop-art]')).toBeVisible();
        await expect(laptop.getByRole('button')).toHaveCount(0);
        await expect(laptop.getByRole('link')).toHaveCount(0);
        const screen = await laptop.locator('.screen').boundingBox();
        const booking = await laptop
          .getByText('Book an appointment', { exact: true })
          .boundingBox();
        expect(booking.y + booking.height).toBeLessThanOrEqual(screen.y + screen.height);
      }
      if (name === 'Graphic')
        await expect(frames.getByText('Book your next haircut')).toBeVisible();
      if (name === 'Video') {
        await expect(frames.locator('[data-video-still]')).toBeVisible();
        await expect(frames.locator('video')).toBeHidden();
        await expect(frames.locator('video')).not.toHaveAttribute('src');
      }
      const size = await frames.boundingBox();
      expect(size.width).toBeCloseTo(stage.width, 1);
      expect(size.height).toBeCloseTo(stage.height, 1);
      (await position()).forEach((value, index) => expect(value).toBeCloseTo(initial[index], 1));
      expect(await frames.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test('video loads only on selection and plays silently once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const requests = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'media') requests.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Video', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(requests).toEqual([]);
  await page.getByRole('button', { name: 'Play preview' }).press('Enter');
  const preview = page.locator('[data-format="video"]');
  const clip = preview.locator('video');
  await expect(clip).toBeVisible();
  await expect(clip).toHaveJSProperty('muted', true);
  await expect(clip).toHaveJSProperty('loop', false);
  await expect.poll(() => clip.evaluate((video) => video.currentTime)).toBeGreaterThan(0);
  await expect.poll(() => clip.evaluate((video) => video.ended), { timeout: 10000 }).toBe(true);
  await expect(preview.getByText('Book an appointment')).toBeVisible();
  await page.getByRole('button', { name: 'Website', exact: true }).click();
  await expect(preview).toBeHidden();
});
