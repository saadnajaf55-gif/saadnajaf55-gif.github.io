import { expect, it } from 'vitest';
import { metadata, siteOrigin } from '../../src/lib/search.js';
import { auditPage, discoveryFiles } from '../../scripts/discovery.mjs';

const site = 'https://studio.example';
const page = {
  title: 'Website design',
  description: 'SK Visual Studio designs websites for small businesses.',
  indexable: true,
};

it.each(['http://localhost:4321', 'https://host/path', 'https://user@host', 'https://host?q=1'])(
  'rejects an invalid production origin %s',
  (url) => expect(() => siteOrigin(url)).toThrow(),
);

it('requires explicit indexing and non-empty metadata', () => {
  expect(() => metadata(site, '/', { title: 'Page' })).toThrow(/indexable/);
  expect(() => metadata(site, '/', { ...page, description: ' ' })).toThrow(/description/);
  expect(() => metadata(site, '/', { ...page, title: '' })).toThrow(/title/);
});

it('uses the stable canonical error document for an excluded 404 response', () => {
  const result = metadata(site, '/missing/page/', {
    title: 'Page not found',
    indexable: false,
    canonicalPath: '/404.html',
  });
  expect(result.canonical).toBe(`${site}/404.html`);
  expect(result.meta.robots).toBe('noindex, follow');
  expect(result.jsonLd).toBeNull();
});

it('connects a canonical page to its site and publisher and safely embeds JSON-LD', () => {
  const title = 'Design </script><script>alert(1)</script>';
  const { canonical, jsonLd } = metadata(site, '/work/', { ...page, title });
  expect(canonical).toBe(site + '/work/');
  expect(jsonLd).not.toContain('<');
  const graph = JSON.parse(jsonLd)['@graph'];
  expect(graph).toContainEqual(
    expect.objectContaining({
      '@type': 'WebPage',
      url: canonical,
      name: title,
      isPartOf: { '@id': site + '/#website' },
    }),
  );
  expect(graph).toContainEqual(
    expect.objectContaining({
      '@type': 'WebSite',
      publisher: { '@id': site + '/#organization' },
    }),
  );
  expect(graph).toContainEqual(
    expect.objectContaining({
      '@type': 'Organization',
      name: 'SK Visual Studio',
      '@id': site + '/#organization',
    }),
  );
});

function documentFor(path, options = page) {
  const { canonical, meta, jsonLd } = metadata(site, path, options);
  return `<html lang="en"><head><title>${options.title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="canonical" href="${canonical}">
    ${Object.entries(meta)
      .map(
        ([key, value]) =>
          `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${value}">`,
      )
      .join('')}
    ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
    </head><body><main><h1>What do we do?</h1>
    <p data-answer>We design websites for small businesses.</p></main></body></html>`;
}

it.each([
  ['<h1>', '<h1 hidden>', /h1/],
  ['data-answer', 'data-answer hidden', /answer/],
  ['<p data-answer>', '<p data-answer style="display:none">', /answer/],
  ['<main>', '<main><img src="example.jpg">', /alt/],
  ['<head>', '<head><meta name="googlebot" content="noindex">', /googlebot/],
  ['og:title', 'missing', /og:title/],
  ['application/ld+json', 'text/plain', /JSON-LD/],
  ['rel="canonical"', 'rel="alternate"', /canonical/],
  ['name="robots"', 'name="other"', /robots/],
])('rejects broken static output for %s', (from, to, expected) => {
  expect(() => auditPage(site, '/', documentFor('/').replace(from, to))).toThrow(expected);
});

it('omits excluded routes and waits for public pages before announcing a sitemap', () => {
  const draft = auditPage(
    site,
    '/draft/',
    documentFor('/draft/', { title: 'Draft', indexable: false }),
  );
  expect(discoveryFiles(site, [draft])).toEqual({ 'robots.txt': 'User-agent: *\nAllow: /\n' });
  const live = auditPage(site, '/', documentFor('/'));
  const files = discoveryFiles(site, [draft, live]);
  expect(files['robots.txt']).toContain('Sitemap: https://studio.example/sitemap.xml');
  expect(files['sitemap.xml']).toContain('<loc>https://studio.example/</loc>');
  expect(files['llms.txt']).toContain('We design websites for small businesses.');
  expect(JSON.stringify(files)).not.toContain('draft');
});

it('rejects an indexable error document and keeps excluded errors out of discovery files', () => {
  expect(() => auditPage(site, '/404.html', documentFor('/404.html'))).toThrow(/404.*noindex/i);
  const error = auditPage(
    site,
    '/404.html',
    documentFor('/404.html', { title: 'Page not found', indexable: false }),
  );
  const files = discoveryFiles(site, [auditPage(site, '/', documentFor('/')), error]);
  expect(files['sitemap.xml']).not.toContain('/404.html');
  expect(files['llms.txt']).not.toContain('/404.html');
});

it('rejects duplicated metadata and pages unreachable from the public home page', () => {
  const home = auditPage(site, '/', documentFor('/'));
  const work = auditPage(site, '/work/', documentFor('/work/'));
  expect(() => discoveryFiles(site, [home, work])).toThrow(/duplicate title/i);
  const unique = auditPage(
    site,
    '/work/',
    documentFor('/work/', {
      ...page,
      title: 'Our work',
      description: 'Explore selected projects.',
    }),
  );
  expect(() => discoveryFiles(site, [home, unique])).toThrow(/unreachable/i);
  const linked = auditPage(
    site,
    '/',
    documentFor('/').replace('</main>', '<a href="/work/">Work</a></main>'),
  );
  expect(discoveryFiles(site, [linked, unique])['sitemap.xml']).toContain(
    '<loc>https://studio.example/work/</loc>',
  );
});

it('rejects a broken internal route', () => {
  const html = documentFor('/').replace('</main>', '<a href="/missing/">Work</a></main>');
  expect(() => discoveryFiles(site, [auditPage(site, '/', html)])).toThrow(/missing/);
});

it('rejects a service overview that is missing approved service routes', () => {
  const home = auditPage(
    site,
    '/',
    documentFor('/').replace('</main>', '<a href="/services/">Services</a></main>'),
  );
  const overview = auditPage(
    site,
    '/services/',
    documentFor('/services/', {
      ...page,
      title: 'Our services',
      description: 'Explore services for small businesses.',
    }).replace('<main>', '<main data-market-overview>'),
  );
  expect(() => discoveryFiles(site, [home, overview])).toThrow(/missing public service/i);
});
