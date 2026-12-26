import {
  brandDescription,
  brandLogo,
  businessProfile,
  siteName,
  socialCard,
  socialProfiles,
} from '../data/brand.js';
import { bookingHref } from '../data/booking.js';

export { siteName };

export const indexDirective = 'index, follow, max-image-preview:large';

export function siteOrigin(value = 'https://skvisualstudio.com') {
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
  const preview = article?.image ?? socialCard;
  const previewUrl = new URL(preview.src, site).href;
  const { hours } = businessProfile;
  const contactPage = pathname === '/contact/';
  const businessDetailsPage = pathname === '/' || contactPage;
  const author =
    article?.author === siteName ? publisher : { '@type': 'Person', name: article?.author };
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        ...publisher,
        name: siteName,
        url: site + '/',
        description: brandDescription,
        logo: {
          '@type': 'ImageObject',
          url: new URL(brandLogo.src, site).href,
          width: brandLogo.width,
          height: brandLogo.height,
        },
        sameAs: [...socialProfiles.map(({ href }) => href), businessProfile.mapsHref],
        ...(businessDetailsPage && { image: new URL(socialCard.src, site).href }),
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          url: bookingHref,
          ...(businessDetailsPage && {
            hoursAvailable: {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: hours.dayOfWeek,
              opens: hours.opens,
              closes: hours.closes,
            },
          }),
        },
        areaServed: businessProfile.serviceAreas.map((name) => ({ '@type': 'Country', name })),
      },
      {
        '@type': 'WebSite',
        ...website,
        name: siteName,
        url: site + '/',
        publisher,
        inLanguage: 'en',
      },
      {
        '@type': contactPage ? 'ContactPage' : 'WebPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: website,
        ...(pathname === '/' && { mainEntity: publisher }),
        ...(contactPage && { about: publisher }),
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
      robots: indexDirective,
      description,
      'og:type': article ? 'article' : 'website',
      'og:site_name': siteName,
      'og:url': canonical,
      'og:title': title,
      'og:description': description,
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': description,
      ...(article && {
        'article:published_time': article.published,
        'article:section': article.category,
        ...(article.updated && { 'article:modified_time': article.updated }),
      }),
      'og:image': previewUrl,
      'og:image:alt': preview.alt,
      ...(preview === socialCard && {
        'og:image:width': String(socialCard.width),
        'og:image:height': String(socialCard.height),
      }),
      'twitter:image': previewUrl,
      'twitter:image:alt': preview.alt,
    },
    // The HTML parser recognises a closing script tag even inside a JSON string.
    jsonLd: JSON.stringify(graph).replaceAll('<', '\\u003c'),
  };
}
