import { expect, test } from '@playwright/test';

test('server-rendered hero starts with the video still and honest CTA states', async ({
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
    'We’re a digital agency that helps you attract the right customers and turn their interest into enquiries and sales.',
  );
  await expect(page.getByText('Packages from $249.99 a month.')).toBeVisible();
  await expect(page.getByText('Book a meeting', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Book a meeting' })).toHaveCount(0);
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
        await expect(laptop.getByText('Haircuts & styling')).toBeVisible();
        await expect(laptop.getByText('Book an appointment')).toBeVisible();
        await expect(laptop.locator('[data-laptop-art]')).toBeVisible();
        await expect(laptop.getByRole('button')).toHaveCount(0);
      }
      if (name === 'Graphic')
        await expect(frames.getByText('Book your next haircut')).toBeVisible();
      if (name === 'Video') {
        await expect(frames.locator('[data-video-still]')).toBeVisible();
        await expect(frames.locator('video')).toBeHidden();
        await expect(frames.locator('video')).not.toHaveAttribute('src');
      }
      const size = await frames.boundingBox();
      expect(size.width).toBe(stage.width);
      expect(size.height).toBe(stage.height);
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
