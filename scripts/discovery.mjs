import assert from 'node:assert/strict';
import { auditMarkup } from './quality.mjs';
import { load } from 'cheerio';
import { metadata, siteName } from '../src/lib/search.js';
import { formatPostDate } from '../src/lib/blog-posts.js';
import { services } from '../src/data/services.js';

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
  const indexable = robots === 'index, follow';
  const description = indexable ? one('meta[name="description"]').attr('content') : undefined;
  const isBlog = pathname.startsWith('/blog/');
  const isArticle = isBlog && pathname !== '/blog/';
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
  if (pathname === '/blog/')
    check(one('main a[href="/rss.xml"]').text().trim(), 'Blog index needs a visible RSS link');

  let article;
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
  const expected = metadata(site, pathname, { title, description, indexable, article });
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
    ...(article && { published: article.published }),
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

  for (const field of ['title', 'description', 'canonical']) {
    const seen = new Set();
    for (const page of pages) {
      const value = clean(page[field]).toLowerCase();
      assert(!seen.has(value), `${page.pathname} — duplicate ${field}`);
      seen.add(value);
    }
  }
  checkNavigation(pages, results);
  const urls = pages.map(
    ({ canonical }) => `  <url><loc>${canonical.replaceAll('&', '&amp;')}</loc></url>`,
  );
  const entries = pages.map(
    ({ heading, canonical, answer }) =>
      `- [${markdown(heading)}](<${canonical}>) — ${markdown(answer)}`,
  );
  return {
    'robots.txt': `${robots}\nSitemap: ${site}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`,
    'llms.txt': `# ${siteName}\n\n## Pages\n\n${entries.join('\n')}\n`,
  };
}
