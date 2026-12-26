import { expect, it } from 'vitest';
import { metadata, siteOrigin } from '../../src/lib/search.js';
import { auditPage, discoveryFiles } from '../../scripts/discovery.mjs';
import { socialProfiles } from '../../src/data/brand.js';

const site = 'https://studio.example';
const page = {
  title: 'Website design',
  description: 'SK Visual Studio designs websites for small businesses.',
  indexable: true,
};
const googleMapsHref =
  'https://www.google.com/maps/place/SK+Visual+Studio/data=!4m2!3m1!1s0x0:0x17e507ed710c3223';
const googleReviewHref = 'https://g.page/r/CSMyDHHtB-UXECE/review';

it('defaults to the website listed on the Business Profile and supports an alternate origin', () => {
  expect(siteOrigin()).toBe('https://skvisualstudio.com');
  expect(siteOrigin(site)).toBe(site);
});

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

it('identifies the organisation with its logo, profiles, contact link and verified service areas', () => {
  const graph = JSON.parse(metadata(site, '/', page).jsonLd)['@graph'];
  const organization = graph.find((node) => node['@type'] === 'Organization');
  expect(JSON.stringify(organization)).not.toContain('923144245331');
  expect(organization).toMatchObject({
    logo: { '@type': 'ImageObject', url: `${site}/logo.png`, width: 600, height: 350 },
    image: `${site}/social-card.png`,
    sameAs: [...socialProfiles.map(({ href }) => href), googleMapsHref],
    description: expect.stringContaining('digital marketing agency'),
    contactPoint: {
      url: 'https://wa.me/message/7Y66ROVV2FLCC1',
      '@type': 'ContactPoint',
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59',
      },
    },
    areaServed: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Pakistan'].map(
      (name) => ({
        '@type': 'Country',
        name,
      }),
    ),
  });
  expect(organization.sameAs).not.toContain(googleReviewHref);
  expect(organization).not.toHaveProperty('address');
  expect(organization).not.toHaveProperty('geo');
  expect(organization).not.toHaveProperty('aggregateRating');
  expect(graph.find((node) => node['@type'] === 'WebPage').mainEntity).toEqual({
    '@id': `${site}/#organization`,
  });
  const contactGraph = JSON.parse(metadata(site, '/contact/', page).jsonLd)['@graph'];
  expect(contactGraph.find((node) => node['@type'] === 'ContactPage')).toMatchObject({
    about: { '@id': `${site}/#organization` },
  });
  const secondaryGraph = JSON.parse(metadata(site, '/packages/', page).jsonLd)['@graph'];
  const secondaryOrganization = secondaryGraph.find((node) => node['@type'] === 'Organization');
  expect(secondaryOrganization.sameAs).toContain(googleMapsHref);
  expect(secondaryOrganization.contactPoint).not.toHaveProperty('hoursAvailable');
});

it('gives pages without their own image the shared social card', () => {
  const { meta } = metadata(site, '/', page);
  expect(meta).toMatchObject({
    'og:image': `${site}/social-card.png`,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': 'SK Visual Studio logo',
    'twitter:card': 'summary_large_image',
    'twitter:image': `${site}/social-card.png`,
  });
  const article = {
    headline: 'Guide',
    summary: 'A guide.',
    author: 'SK Visual Studio',
    category: 'Branding',
    tags: [],
    published: '2026-01-01T00:00:00.000Z',
    image: { src: '/hero.webp', alt: 'A hero' },
  };
  const own = metadata(site, '/blog/guide/', { ...page, article }).meta;
  expect(own['og:image']).toBe(`${site}/hero.webp`);
  expect(own['og:image:alt']).toBe('A hero');
  expect(own).not.toHaveProperty('og:image:width');
});

it('allows search engines to show large image previews on indexable pages', () => {
  expect(metadata(site, '/', page).meta.robots).toBe('index, follow, max-image-preview:large');
});

it('dates only pages with a known publication or revision date in the sitemap', () => {
  const home = auditPage(
    site,
    '/',
    documentFor('/').replace('</main>', '<a href="/a/">A</a><a href="/b/">B</a></main>'),
  );
  const extra = (name) =>
    auditPage(
      site,
      `/${name}/`,
      documentFor(`/${name}/`, { ...page, title: name, description: `About ${name}.` }),
    );
  const published = '2026-01-01T00:00:00.000Z';
  const sitemap = discoveryFiles(site, [
    home,
    { ...extra('a'), published },
    { ...extra('b'), published, updated: '2026-02-01T00:00:00.000Z' },
  ])['sitemap.xml'];
  expect(sitemap).toContain(`<loc>${site}/</loc></url>`);
  expect(sitemap).toContain(`<loc>${site}/a/</loc><lastmod>2026-01-01</lastmod>`);
  expect(sitemap).toContain(`<loc>${site}/b/</loc><lastmod>2026-02-01</lastmod>`);
});

it('audits numbered blog pages as listings instead of articles', () => {
  const path = '/blog/page/2/';
  const listing = documentFor(path)
    .replace(
      '</head>',
      `<link rel="alternate" type="application/rss+xml" href="${site}/rss.xml"></head>`,
    )
    .replace('</main>', '<a href="/rss.xml">Subscribe via RSS</a></main>');
  const result = auditPage(site, path, listing);
  expect(result).toMatchObject({ indexable: true, canonical: `${site}${path}` });
  expect(result).not.toHaveProperty('published');
  expect(() => auditPage(site, '/blog/an-article/', listing)).toThrow();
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

it('includes the Google listing in the text index when a public page links to it visibly', () => {
  const home = auditPage(
    site,
    '/',
    documentFor('/').replace(
      '</main>',
      `<a href="${googleMapsHref}">Google Business Profile</a></main>`,
    ),
  );
  expect(discoveryFiles(site, [home])['llms.txt']).toContain(
    `[SK Visual Studio on Google Maps](<${googleMapsHref}>)`,
  );
  const hidden = auditPage(
    site,
    '/',
    documentFor('/').replace('</main>', `<a hidden href="${googleMapsHref}">Profile</a></main>`),
  );
  expect(discoveryFiles(site, [hidden])['llms.txt']).not.toContain(googleMapsHref);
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
