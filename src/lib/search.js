export const siteName = 'SK Visual Studio';

export function siteOrigin(value = 'https://saadnajaf55-gif.github.io') {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.href !== url.origin + '/') {
    throw new Error(
      'SITE_URL must be an HTTPS origin without credentials, path, query or fragment.',
    );
  }
  return url.origin;
}

/**
 * @typedef {{title: string, indexable: true, description: string} |
 *           {title: string, indexable: false}} SearchPage
 */

/**
 * @param {string} site
 * @param {string} pathname
 * @param {SearchPage} page
 */
export function metadata(site, pathname, page) {
  if (typeof page?.indexable !== 'boolean')
    throw new Error(`${pathname} requires an explicit indexable flag`);
  const title = page.title?.trim();
  if (!title) throw new Error(`${pathname} needs a title`);
  const canonical = new URL(pathname, site).href;
  if (!canonical.startsWith(site + '/')) throw new Error('Canonical URL must be on this site');

  if (!page.indexable) {
    return { title, canonical, meta: { robots: 'noindex, follow' }, jsonLd: null };
  }

  const description = page.description?.trim();
  if (!description) throw new Error(`${pathname} needs a description`);
  const publisher = { '@id': site + '/#organization' };
  const website = { '@id': site + '/#website' };
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', ...publisher, name: siteName, url: site + '/' },
      {
        '@type': 'WebSite',
        ...website,
        name: siteName,
        url: site + '/',
        publisher,
        inLanguage: 'en',
      },
      {
        '@type': 'WebPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: website,
      },
    ],
  };

  return {
    title,
    canonical,
    meta: {
      robots: 'index, follow',
      description,
      'og:type': 'website',
      'og:site_name': siteName,
      'og:url': canonical,
      'og:title': title,
      'og:description': description,
      'twitter:card': 'summary',
      'twitter:title': title,
      'twitter:description': description,
    },
    // The HTML parser recognises a closing script tag even inside a JSON string.
    jsonLd: JSON.stringify(graph).replaceAll('<', '\\u003c'),
  };
}
