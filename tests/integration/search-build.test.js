import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { auditPage } from '../../scripts/discovery.mjs';
import { load } from 'cheerio';

it('builds public routes through the real layout and generates discovery files on a custom domain', () => {
  execFileSync(
    process.execPath,
    ['node_modules/astro/bin/astro.mjs', 'build', '--root', 'tests/fixtures'],
    {
      env: { ...process.env, SITE_URL: 'https://studio.example' },
    },
  );
  const read = (file) => readFileSync(`tests/fixtures/dist/${file}`, 'utf8');
  expect(read('index.html')).toContain('href="#main-content"');
  expect(read('index.html')).toContain('id="main-content"');
  expect(read('robots.txt')).toContain('Sitemap: https://studio.example/sitemap.xml');
  expect(read('sitemap.xml')).toContain('<loc>https://studio.example/services/</loc>');
  expect(read('sitemap.xml')).toContain(
    '<loc>https://studio.example/blog/fixture-branding-guide/</loc><lastmod>2025-04-01</lastmod>',
  );
  for (const file of ['social-card.png', 'logo.png'])
    expect(existsSync(`tests/fixtures/dist/${file}`)).toBe(true);
  expect(read('llms.txt')).toContain('SK Visual Studio designs graphics, videos and websites.');
  expect(read('services/index.html')).toContain('https://studio.example/services/#webpage');
  expect(read('blog/index.html')).toContain('https://studio.example/rss.xml');
  expect(read('blog/index.html')).toContain('/blog/fixture-branding-guide/');
  const article = read('blog/fixture-branding-guide/index.html');
  expect(article).toContain('"@type":"BlogPosting"');
  expect(article).toContain('"@type":"BreadcrumbList"');
  expect(article).toContain('data-answer');
  expect(article).toContain('https://studio.example/blog/fixture-branding-guide/');
  const $ = load(article);
  const schema = JSON.parse($('script[type="application/ld+json"]').text())['@graph'];
  expect(schema.find((node) => node['@type'] === 'BlogPosting')).toMatchObject({
    headline: 'Fixture branding guide',
    author: { '@id': 'https://studio.example/#organization' },
    publisher: { '@id': 'https://studio.example/#organization' },
    datePublished: '2025-03-01T00:00:00.000Z',
    dateModified: '2025-04-01T00:00:00.000Z',
    image: $('meta[property="og:image"]').attr('content'),
  });
  expect(schema.some((node) => node['@type'] === 'FAQPage')).toBe(false);
  const withoutImage = load(read('blog/fixture-related-branding/index.html'));
  const textArticle = JSON.parse(withoutImage('script[type="application/ld+json"]').text())[
    '@graph'
  ].find((node) => node['@type'] === 'BlogPosting');
  expect(textArticle.author).toEqual({ '@type': 'Person', name: 'Fixture Editorial Author' });
  expect(textArticle).not.toHaveProperty('image');
  expect(textArticle).not.toHaveProperty('dateModified');
  expect(withoutImage('meta[property="og:image"]').attr('content')).toBe(
    'https://studio.example/social-card.png',
  );
  $('[data-article-author]').text('Incorrect author');
  expect(() =>
    auditPage('https://studio.example', '/blog/fixture-branding-guide/', $.html()),
  ).toThrow(/JSON-LD mismatch/);
  for (const file of ['sitemap.xml', 'llms.txt', 'rss.xml']) {
    const body = read(file);
    expect(body).toContain('https://studio.example/blog/fixture-branding-guide/');
    expect(body).not.toContain('fixture-draft');
    expect(body).not.toContain('fixture-future');
  }
}, 15000);
