const legalPages = [
  { label: 'Privacy Policy', slugs: ['privacy-policy'] },
  { label: 'Cookie Policy', slugs: ['cookie-policy'] },
  { label: 'Terms', slugs: ['terms', 'terms-and-conditions'] },
];

/** @param {string[]} pagePaths */
export function legalFooterLinks(pagePaths) {
  const routes = new Set(
    pagePaths.map((path) =>
      path
        .replace(/^\/src\/pages\//, '')
        .replace(/\.(astro|md|mdx)$/, '')
        .replace(/\/index$/, ''),
    ),
  );
  return legalPages.flatMap(({ label, slugs }) => {
    const slug = slugs.find((slug) => routes.has(slug));
    return slug ? [{ label, href: `/${slug}/` }] : [];
  });
}
