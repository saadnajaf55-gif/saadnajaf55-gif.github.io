import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { socialProfiles } from '../../src/data/brand.js';
import { legalFooterLinks } from '../../src/data/footer.js';

describe('footer social profiles', () => {
  it('links to the public LinkedIn company page, not its admin area', () => {
    expect(socialProfiles.find(({ platform }) => platform === 'LinkedIn')?.href).toBe(
      'https://www.linkedin.com/company/theskvisualstudio',
    );
  });

  it.each(socialProfiles)('has a matching stored icon for $platform', ({ platform }) => {
    const file = new URL(`../../src/assets/social/${platform.toLowerCase()}.svg`, import.meta.url);
    expect(readFileSync(file, 'utf8')).toContain(`<title>${platform}</title>`);
  });
});

describe('footer legal links', () => {
  it('only links to existing dedicated legal pages', () => {
    expect(legalFooterLinks(['/src/pages/index.astro', '/src/pages/[section].astro'])).toEqual([]);
    expect(legalFooterLinks(['/src/pages/privacy-policy.astro'])).toEqual([
      { label: 'Privacy Policy', href: '/privacy-policy/' },
    ]);
    expect(
      legalFooterLinks(['/src/pages/privacy-policy/index.astro', '/src/pages/terms/index.md']),
    ).toEqual([
      { label: 'Privacy Policy', href: '/privacy-policy/' },
      { label: 'Terms', href: '/terms/' },
    ]);
    expect(legalFooterLinks(['/src/pages/terms-and-conditions.astro'])).toEqual([
      { label: 'Terms', href: '/terms-and-conditions/' },
    ]);
  });

  it('links the cookie notice when present', () => {
    expect(legalFooterLinks(['/src/pages/cookie-policy.astro'])).toEqual([
      { label: 'Cookie Policy', href: '/cookie-policy/' },
    ]);
  });

  it('supports the current Astro project root, including fixture sites', () => {
    expect(legalFooterLinks(['/src/pages/privacy-policy/index.astro'])).toEqual([
      { label: 'Privacy Policy', href: '/privacy-policy/' },
    ]);
  });
});
