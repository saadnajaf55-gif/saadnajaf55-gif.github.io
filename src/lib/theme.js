export const themeKey = 'sk-visual-studio:theme';

/**
 * @param {string | undefined} preference
 * @param {boolean} prefersDark
 */
export function resolveTheme(preference, prefersDark) {
  if (preference === 'dark' || preference === 'light') return preference;
  return prefersDark ? 'dark' : 'light';
}
