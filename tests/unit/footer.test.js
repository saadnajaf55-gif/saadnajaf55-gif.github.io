import { describe, expect, it } from 'vitest';
import { legalFooterLinks } from '../../src/data/footer.js';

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

  it('supports the current Astro project root, including fixture sites', () => {
    expect(legalFooterLinks(['/src/pages/privacy-policy/index.astro'])).toEqual([
      { label: 'Privacy Policy', href: '/privacy-policy/' },
    ]);
  });
});
