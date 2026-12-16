import { expect, it } from 'vitest';
import { resolveTheme } from '../../src/lib/theme.js';

it.each([
  ['light', true, 'light'],
  ['dark', false, 'dark'],
  [undefined, false, 'light'],
  [undefined, true, 'dark'],
  ['invalid', true, 'dark'],
])('resolves preference %s with system dark mode %s to %s', (preference, prefersDark, theme) => {
  expect(resolveTheme(preference, prefersDark)).toBe(theme);
});
