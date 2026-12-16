import assert from 'node:assert/strict';
import { auditMarkup } from './quality.mjs';
import { load } from 'cheerio';
import { metadata, siteName } from '../src/lib/search.js';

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
  const expected = metadata(site, pathname, { title, description, indexable });
  check(
    one('head link[rel="canonical"]').attr('href') === expected.canonical,
    'Incorrect canonical',
  );
  for (const [key, value] of Object.entries(expected.meta)) {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    check(one(`head meta[${attribute}="${key}"]`).attr('content') === value, `Incorrect ${key}`);
  }
  check(!$('img:not([alt])').length, 'Each image needs an alt attribute');
  auditMarkup(pathname, $, Buffer.byteLength(html));
  const schema = $('script[type="application/ld+json"]');
  if (!indexable) {
    check(!schema.length, 'Excluded pages must omit JSON-LD');
    return { pathname, indexable };
  }
  check(schema.length === 1, 'Expected one JSON-LD graph');
  assert.deepEqual(
    JSON.parse(schema.text()),
    JSON.parse(expected.jsonLd),
    `${pathname} — JSON-LD mismatch`,
  );

  $('script,style,template,noscript,[hidden],[aria-hidden="true"],.hidden').remove();
  $('[style]')
    .filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/i.test($(node).attr('style')))
    .remove();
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
