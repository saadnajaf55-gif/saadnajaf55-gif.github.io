import { siteName } from '../data/brand.js';

export { siteName };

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
 * @typedef {{headline: string, summary: string, author: string, category: string, tags: string[], published: string, updated?: string, image?: {src: string, alt: string}}} ArticleSEO
 * @typedef {{name:string,summary:string,areas:{name:string,type:string,country?:string}[],crumbs:{name:string,href:string}[]}} ServiceSEO
 * @typedef {{title: string, indexable: true, description: string, article?: ArticleSEO, service?: ServiceSEO} |
 *           {title: string, indexable: false, canonicalPath?: string}} SearchPage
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
  const canonical = new URL(
    !page.indexable && page.canonicalPath ? page.canonicalPath : pathname,
    site,
  ).href;
  if (!canonical.startsWith(site + '/')) throw new Error('Canonical URL must be on this site');

  if (!page.indexable) {
    return { title, canonical, meta: { robots: 'noindex, follow' }, jsonLd: null };
  }

  const description = page.description?.trim();
  if (!description) throw new Error(`${pathname} needs a description`);
  const publisher = { '@id': site + '/#organization' };
  const website = { '@id': site + '/#website' };
  const article = page.article;
  const service = page.service;
  const articleId = { '@id': canonical + '#article' };
  const serviceId = { '@id': canonical + '#service' };
  const breadcrumbsId = { '@id': canonical + '#breadcrumbs' };
  const image = article?.image && new URL(article.image.src, site).href;
  const author =
    article?.author === siteName ? publisher : { '@type': 'Person', name: article?.author };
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
        ...(article && { mainEntity: articleId, breadcrumb: breadcrumbsId }),
        ...(service && { mainEntity: serviceId, breadcrumb: breadcrumbsId }),
      },
      ...(article
        ? [
            {
              '@type': 'BlogPosting',
              ...articleId,
              url: canonical,
              headline: article.headline,
              description,
              abstract: article.summary,
              author,
              publisher,
              inLanguage: 'en-GB',
              articleSection: article.category,
              ...(article.tags.length && { keywords: article.tags.join(', ') }),
              datePublished: article.published,
              ...(article.updated && { dateModified: article.updated }),
              ...(image && { image }),
              mainEntityOfPage: { '@id': canonical + '#webpage' },
            },
            {
              '@type': 'BreadcrumbList',
              ...breadcrumbsId,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: site + '/blog/' },
                { '@type': 'ListItem', position: 3, name: article.headline, item: canonical },
              ],
            },
          ]
        : []),
      ...(service
        ? [
            {
              '@type': 'Service',
              ...serviceId,
              name: service.name,
              serviceType: service.name,
              description: service.summary,
              url: canonical,
              provider: publisher,
              areaServed: service.areas.map(({ name, type, country }) => ({
                '@type': type,
                name,
                ...(country && { containedInPlace: { '@type': 'Country', name: country } }),
              })),
            },
            {
              '@type': 'BreadcrumbList',
              ...breadcrumbsId,
              itemListElement: service.crumbs.map(({ name, href }, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name,
                item: new URL(href, site).href,
              })),
            },
          ]
        : []),
    ],
  };

  return {
    title,
    canonical,
    meta: {
      robots: 'index, follow',
      description,
      'og:type': article ? 'article' : 'website',
      'og:site_name': siteName,
      'og:url': canonical,
      'og:title': title,
      'og:description': description,
      'twitter:card': image ? 'summary_large_image' : 'summary',
      'twitter:title': title,
      'twitter:description': description,
      ...(article && {
        'article:published_time': article.published,
        'article:section': article.category,
        ...(article.updated && { 'article:modified_time': article.updated }),
      }),
      ...(image &&
        article?.image && {
          'og:image': image,
          'og:image:alt': article.image.alt,
          'twitter:image': image,
          'twitter:image:alt': article.image.alt,
        }),
    },
    // The HTML parser recognises a closing script tag even inside a JSON string.
    jsonLd: JSON.stringify(graph).replaceAll('<', '\\u003c'),
  };
}
