import assert from 'node:assert/strict';
import { auditMarkup } from './quality.mjs';
import { load } from 'cheerio';
import { indexDirective, metadata, siteName } from '../src/lib/search.js';
import { blogPageNumber } from '../src/lib/blog-pages.js';
import { formatPostDate } from '../src/lib/blog-posts.js';
import { brandLogo, businessProfile } from '../src/data/brand.js';
import { services } from '../src/data/services.js';
import { marketAvailability } from '../src/data/service-locations.js';
import { serviceLocations, serviceLocationPage } from '../src/lib/service-markets.ts';
import { locationHref } from '../src/data/location.ts';
import { serviceHref, serviceLocationHref } from '../src/data/navigation.js';

const clean = (text) => text.replace(/\s+/g, ' ').trim();

// Read the built document with scripts disabled, including pages outside SiteLayout.
export function auditPage(site, pathname, html) {
  const $ = load(html, { scriptingEnabled: false });
  const check = (condition, message) => assert(condition, `${pathname} — ${message}`);
  function one(selector) {
    const nodes = $(selector);
    check(nodes.length === 1, `Expected one ${selector}`);
    return nodes;
  }

  check($('html').attr('lang') === 'en', 'Missing English language declaration');
  const title = one('head title').text();
  check(
    !$('meta[name="googlebot" i],meta[name="bingbot" i]').length,
    'Remove separate googlebot or bingbot overrides',
  );
  const robots = one('meta[name="robots"]').attr('content');
  const indexable = robots === indexDirective;
  if (pathname === '/404.html')
    check(robots === 'noindex, follow', 'The 404 error page must be noindex');
  const description = indexable ? one('meta[name="description"]').attr('content') : undefined;
  const isBlog = pathname.startsWith('/blog/');
  const isArticle = isBlog && !blogPageNumber(pathname);
  if (isBlog) {
    check(
      one('link[rel="alternate"][type="application/rss+xml"]').attr('href') === `${site}/rss.xml`,
      'Incorrect RSS autodiscovery link',
    );
    if (isArticle) check(indexable, 'Published blog routes must be indexable');
  }
  check(!$('img:not([alt])').length, 'Each image needs an alt attribute');
  auditMarkup(pathname, $, Buffer.byteLength(html));
  const schema = $('script[type="application/ld+json"]');
  const schemaText = schema.text();
  const schemaCount = schema.length;

  $('script,style,template,noscript,[hidden],[aria-hidden="true"],.hidden').remove();
  $('[style]')
    .filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/i.test($(node).attr('style')))
    .remove();
  if (blogPageNumber(pathname))
    check(one('main a[href="/rss.xml"]').text().trim(), 'Blog index needs a visible RSS link');

  let article;
  let service;
  const servicePath = /^\/services\/([^/]+)(?:\/([^/]+))?\/$/.exec(pathname);
  const serviceDefinition = servicePath && services.find(({ id }) => id === servicePath[1]);
  if (serviceDefinition && indexable) {
    const name = clean(one('main [data-service-name]').text());
    check(name === serviceDefinition.name, 'Service name must match the route');
    const summary = clean(one('main p[data-answer]').text());
    const areas = $('main [data-service-area]')
      .map((_, node) => ({ name: clean($(node).text()), type: $(node).attr('data-service-area') }))
      .get();
    const local = servicePath[2] && serviceLocationPage(pathname);
    if (servicePath[2]) {
      check(local, 'Location-specific service page must match the location catalogue');
      check(
        areas.length === 1 && ['City', 'Country', 'AdministrativeArea'].includes(areas[0].type),
        'Service location needs one accurate visible area',
      );
      if (areas[0].type !== 'Country')
        areas[0].country = clean(one('[data-service-country]').text());
      check(
        areas[0].name === local.area.name &&
          areas[0].type === local.type &&
          (areas[0].country ?? areas[0].name) === local.market.name,
        'Service area and country must match the location catalogue',
      );
      check(
        summary === local.entry.description &&
          clean(one('main h1').text()) === local.entry.headline &&
          title === local.entry.title &&
          description === local.entry.description,
        'Local service metadata must match the published content',
      );
    } else {
      const expected = Object.entries(marketAvailability)
        .filter(([, ids]) => ids.includes(serviceDefinition.id))
        .map(([id]) => (id === 'usa' ? '/services/' : `/services/${id}/`));
      const hrefs = $('main [data-service-area]')
        .map((_, el) => $(el).attr('href'))
        .get();
      check(
        areas.length === expected.length &&
          areas.every(({ type }) => type === 'Country') &&
          expected.every((href) => hrefs.includes(href)),
        'Service areas must match marketed countries',
      );
    }
    const crumbs = $('nav[aria-label="Breadcrumb"] li')
      .map((_, node) => ({
        name: clean($(node).text()),
        href: $(node).find('a').attr('href') ?? pathname,
      }))
      .get();
    check(
      crumbs.length === (local ? 4 : 3) &&
        crumbs[0]?.href === '/' &&
        crumbs[1]?.href === '/services/' &&
        crumbs[2]?.href === serviceHref(serviceDefinition.id) &&
        crumbs[2]?.name === serviceDefinition.name &&
        (!local || (crumbs[3]?.href === pathname && crumbs[3]?.name === areas[0].name)),
      'Service breadcrumb does not match the route',
    );
    service = { name, summary, areas, crumbs };
  }
  if (isArticle) {
    const headline = clean(one('main article h1').text());
    const summary = clean(one('main article p[data-answer]').text());
    const author = clean(one('main article [data-article-author]').text());
    const category = clean(one('main article [data-article-category]').text());
    check(
      headline && summary.length >= 20 && author && services.some(({ name }) => name === category),
      'Missing or invalid visible article details',
    );
    check(
      title.length <= 60 && description?.length >= 20 && description.length <= 155,
      'Article SEO title or description outside limits',
    );
    const date = (selector) => {
      const node = one(selector);
      const value = node.attr('datetime');
      const parsed = new Date(value ?? '');
      check(
        Number.isFinite(parsed.getTime()) &&
          parsed.toISOString() === value &&
          clean(node.text()) === formatPostDate(parsed),
        'Article date must match its visible date and ISO timestamp',
      );
      return value;
    };
    const published = date('main article time[data-published]');
    check(new Date(published) <= new Date(), 'Article publication date is in the future');
    const updated = $('main article time[data-updated]').length
      ? date('main article time[data-updated]')
      : undefined;
    check(!updated || updated >= published, 'Article revision date precedes publication');
    const image = $('main article img[data-featured-image]').length
      ? one('main article img[data-featured-image]')
      : undefined;
    if (image)
      check(
        clean(image.attr('alt') ?? '') &&
          image.attr('src') &&
          new URL(image.attr('src'), site).origin === site,
        'Invalid article image',
      );
    const crumbs = $('nav[aria-label="Breadcrumb"] li');
    check(
      crumbs.length === 3 &&
        clean(crumbs.eq(0).text()) === 'Home' &&
        crumbs.eq(0).find('a').attr('href') === '/' &&
        clean(crumbs.eq(1).text()) === 'Blog' &&
        crumbs.eq(1).find('a').attr('href') === '/blog/' &&
        clean(crumbs.eq(2).text()) === headline &&
        crumbs.eq(2).attr('aria-current') === 'page',
      'Breadcrumbs must match the visible article',
    );
    article = {
      headline,
      summary,
      author,
      category,
      published,
      updated,
      tags: $('[data-article-tag]')
        .map((_, tag) => clean($(tag).text()))
        .get(),
      ...(image && { image: { src: image.attr('src'), alt: image.attr('alt') } }),
    };
  }
  const expected = metadata(site, pathname, { title, description, indexable, article, service });
  check(
    one('head link[rel="canonical"]').attr('href') === expected.canonical,
    'Incorrect canonical',
  );
  for (const [key, value] of Object.entries(expected.meta)) {
    const attribute = key.startsWith('og:') || key.startsWith('article:') ? 'property' : 'name';
    check(one(`head meta[${attribute}="${key}"]`).attr('content') === value, `Incorrect ${key}`);
  }
  if (!indexable) {
    check(!schemaCount, 'Excluded pages must omit JSON-LD');
    return { pathname, indexable };
  }
  check(schemaCount === 1, 'Expected one JSON-LD graph');
  assert.deepEqual(
    JSON.parse(schemaText),
    JSON.parse(expected.jsonLd),
    `${pathname} — JSON-LD mismatch`,
  );

  one('main');
  one('h1');
  const heading = clean(one('main h1').text());
  const answer = clean(one('main p[data-answer]').text());
  check(heading && answer, 'Write a visible h1 and direct answer');
  const links = new Set();
  for (const anchor of $('a[href]')) {
    const url = new URL($(anchor).attr('href'), expected.canonical);
    if (url.origin === site) links.add(url.pathname);
  }
  return {
    pathname,
    indexable,
    canonical: expected.canonical,
    title,
    description,
    heading,
    answer,
    links,
    ...($('main[data-market-overview],main [data-market-overview]').length && {
      marketOverview: true,
    }),
    ...(article && { published: article.published, updated: article.updated }),
    ...($(`main a[href="${businessProfile.mapsHref}"]`).text().trim() && { googleProfile: true }),
    images: [expected.meta['og:image'], new URL(brandLogo.src, site).href],
  };
}

function checkNavigation(pages, results) {
  const paths = new Set(results.map((page) => page.pathname));
  const routes = new Map(pages.map((page) => [page.pathname, page]));
  const reachable = new Set(['/']);
  for (const path of reachable) {
    for (const link of routes.get(path)?.links ?? []) {
      if (!/\.[^/]+$/.test(link) || link.endsWith('.html')) {
        assert(paths.has(link), `${path} links to missing page ${link}`);
      }
      if (routes.has(link)) reachable.add(link);
    }
  }
  for (const path of routes.keys()) {
    assert(reachable.has(path), `${path} is unreachable from the public home page`);
  }
}

function markdown(text) {
  return text.replace(/[\\[\]<>*_\x60]/g, '\\$&');
}

export function discoveryFiles(site, results) {
  const pages = results.filter((page) => page.indexable);
  const robots = 'User-agent: *\nAllow: /\n';
  if (!pages.length) return { 'robots.txt': robots };

  if (results.some(({ pathname, marketOverview }) => pathname === '/services/' && marketOverview)) {
    const pagesByPath = new Map(pages.map((page) => [page.pathname, page]));
    const required = [
      ...services.map(({ id }) => serviceHref(id)),
      ...serviceLocations.map(({ entry }) => serviceLocationHref(entry.service, entry.location)),
    ];
    for (const path of required)
      assert(pagesByPath.has(path), `Missing public service page ${path}`);
    for (const { entry } of serviceLocations) {
      const overviewPath = locationHref(entry.location);
      const overview = pagesByPath.get(overviewPath);
      const path = serviceLocationHref(entry.service, entry.location);
      assert(
        overview?.marketOverview && overview.links.has(path),
        `${overviewPath} must link to ${path}`,
      );
    }
  }

  for (const field of ['title', 'description', 'canonical']) {
    const seen = new Set();
    for (const page of pages) {
      const value = clean(page[field]).toLowerCase();
      assert(!seen.has(value), `${page.pathname} — duplicate ${field}`);
      seen.add(value);
    }
  }
  checkNavigation(pages, results);
  // Only articles carry verified dates. A build date would be a misleading lastmod.
  const urls = pages.map(({ canonical, published, updated }) => {
    const modified = updated ?? published;
    const lastmod = modified ? `<lastmod>${modified.slice(0, 10)}</lastmod>` : '';
    return `  <url><loc>${canonical.replaceAll('&', '&amp;')}</loc>${lastmod}</url>`;
  });
  const entries = pages.map(
    ({ heading, canonical, answer }) =>
      `- [${markdown(heading)}](<${canonical}>) — ${markdown(answer)}`,
  );
  const profile = pages.some(({ googleProfile }) => googleProfile)
    ? `## Business profile\n\n- [${siteName} on Google Maps](<${businessProfile.mapsHref}>) — Business information and reviews.\n\n`
    : '';
  return {
    'robots.txt': `${robots}\nSitemap: ${site}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`,
    'llms.txt': `# ${siteName}\n\n${profile}## Pages\n\n${entries.join('\n')}\n`,
  };
}
