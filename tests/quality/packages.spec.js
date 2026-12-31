import { expect, test } from '@playwright/test';
import { checkPerformance } from '../../scripts/quality.mjs';
import { checkAccessibility } from './accessibility.js';
import { measurePage } from './measure.js';

test.skip(() => test.info().project.name === 'fixture', 'The fixture has no Packages page.');

test('service package keyboard focus meets mobile interaction budgets', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 850 });
  const metrics = await measurePage(page, '/services/branding-design/perth/', async () => {
    const links = page.locator('[data-service-package] a');
    await links.first().focus();
    await page.keyboard.press('Tab');
    await expect(links.nth(1)).toBeFocused();
    await expect(links.nth(1)).toBeInViewport();
  });
  checkPerformance(metrics);
  await checkAccessibility(page, info);
});

for (const [width, colorScheme] of [
  [320, 'light'],
  [320, 'dark'],
  [850, 'dark'],
]) {
  test(
    `package categories, comparison and expanded FAQ pass axe at ${width}px in ${colorScheme}`,
    { tag: '@packages-accessibility' },
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/packages/');
      for (const link of await page
        .getByRole('navigation', { name: 'Package categories' })
        .getByRole('link')
        .all()) {
        await link.click();
        await checkAccessibility(page, info);
      }
      await page.getByText('Can I cancel anytime?', { exact: true }).click();
      await checkAccessibility(page, info);
    },
  );
}

test(
  'switching pricing categories meets mobile interaction budgets',
  { tag: '@packages-performance' },
  async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 850 });
    const metrics = await measurePage(page, '/packages/', async (page) => {
      await page
        .getByRole('navigation', { name: 'Package categories' })
        .getByRole('link', { name: 'Web Development' })
        .click();
      await expect(page.locator('#web-development')).toBeVisible();
    });
    await info.attach('packages-performance', {
      body: JSON.stringify(metrics),
      contentType: 'application/json',
    });
    checkPerformance(metrics);
  },
);

test('each comparison group aligns the named plans with nonempty row headings and cells', async ({
  page,
}) => {
  await page.goto('/packages/');
  for (const link of await page
    .getByRole('navigation', { name: 'Package categories' })
    .getByRole('link')
    .all()) {
    await link.click();
    const table = page.getByRole('table');
    const plans = table.getByRole('columnheader');
    await expect(plans.first()).toHaveText('Feature');
    const count = await plans.count();
    expect(count).toBeGreaterThanOrEqual(4);
    const cells = await table.evaluate((element) =>
      Array.from(element.tBodies, (group) => ({
        group: group.rows[0].cells[0].scope,
        span: group.rows[0].cells[0].colSpan,
        rows: Array.from(group.rows)
          .slice(1)
          .map((row) => ({
            heading: row.cells[0].scope,
            text: row.cells[0].textContent.trim(),
            values: Array.from(row.cells)
              .slice(1)
              .map((cell) => cell.textContent.trim()),
          })),
      })),
    );
    for (const group of cells) {
      expect(group.group).toBe('rowgroup');
      expect(group.span).toBe(count);
      expect(group.rows.length).toBeGreaterThan(0);
      for (const row of group.rows) {
        expect(row.heading).toBe('row');
        expect(row.text).toBeTruthy();
        expect(row.values).toHaveLength(count - 1);
        expect(row.values.every(Boolean)).toBe(true);
      }
    }
    const tree = await table.ariaSnapshot();
    expect(tree).toContain('columnheader "Starter"');
    expect(tree).toContain('rowheader "Monthly price"');
    expect(tree).toContain('cell "Included"');
  }
});
