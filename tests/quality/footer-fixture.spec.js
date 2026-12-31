import { expect, test } from '@playwright/test';

// The fixture contains short, heading-only pages that exercise the shared document layout.
test('footer stays at the bottom of a short page and outside the main landmark', async ({
  page,
}) => {
  test.skip(test.info().project.name !== 'fixture', 'Short section pages exist in the fixture.');
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.goto('/contact/');
  const footer = page.getByRole('contentinfo');
  await expect(page.locator('body > main + footer')).toHaveCount(1);
  const main = await page.getByRole('main').boundingBox();
  const box = await footer.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(main.y + main.height - 1);
  expect(Math.abs(box.y + box.height - 1200)).toBeLessThanOrEqual(1);
  const legal = footer.getByRole('navigation', { name: 'Legal' });
  await expect(legal.getByRole('link')).toHaveCount(1);
  const meeting = footer.getByRole('link', { name: 'Book a meeting', exact: true });
  await meeting.click();
  const dialog = page.getByRole('dialog', { name: 'Book a meeting' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(meeting).toBeFocused();
  await legal.getByRole('link', { name: 'Privacy Policy' }).click();
  await expect(page).toHaveURL('/privacy-policy/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture privacy policy');
});
