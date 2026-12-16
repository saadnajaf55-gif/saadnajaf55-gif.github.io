import { expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Reuse this for states that only appear after interaction, such as dialogs and form errors.
export async function checkAccessibility(page, info) {
  const { violations, incomplete } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  if (violations.length || incomplete.length) {
    await info.attach('axe-review', {
      body: JSON.stringify({ violations, incomplete }, null, 2),
      contentType: 'application/json',
    });
  }
  expect(
    violations.map(({ id, help, nodes }) => ({
      id,
      help,
      targets: nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}
