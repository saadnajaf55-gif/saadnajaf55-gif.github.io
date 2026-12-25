import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blogListingPaths } from '../src/lib/blog-pages.js';
import { auditPage, discoveryFiles } from './discovery.mjs';

export function searchIntegration(site) {
  return {
    name: 'search',
    hooks: {
      async 'astro:build:done'({ dir, logger }) {
        const root = fileURLToPath(dir);
        const files = await readdir(root, { recursive: true });
        const html = files.filter((file) => file.endsWith('.html')).sort();
        if (!html.includes('index.html')) throw new Error('Missing home page');
        const pages = [];
        for (const file of html) {
          const pathname =
            '/' +
            file
              .split(sep)
              .join('/')
              .replace(/(^|\/)index\.html$/, '$1');
          pages.push(auditPage(site, pathname, await readFile(join(root, file), 'utf8')));
        }
        for (const file of ['robots.txt', 'sitemap.xml', 'llms.txt']) {
          if (files.includes(file))
            throw new Error(`Remove the hand-written ${file}. Search generates it.`);
        }
        const built = new Set(files.map((file) => '/' + file.split(sep).join('/')));
        for (const { pathname, images = [] } of pages) {
          for (const image of images) {
            if (!built.has(decodeURI(new URL(image).pathname)))
              throw new Error(`${pathname} references missing image ${image}`);
          }
        }
        const output = discoveryFiles(site, pages);
        const blog = pages.find(({ pathname }) => pathname === '/blog/');
        if (blog) {
          if (!files.includes('rss.xml')) throw new Error('Missing blog RSS feed');
          const { load } = await import('cheerio');
          const feed = load(await readFile(join(root, 'rss.xml'), 'utf8'), { xml: true });
          const posts = pages
            .filter(({ published }) => published)
            .sort(
              (a, b) =>
                b.published.localeCompare(a.published) ||
                a.pathname.localeCompare(b.pathname, 'en'),
            );
          const listed = [];
          for (const path of blogListingPaths(pages.map(({ pathname }) => pathname))) {
            const index = load(await readFile(join(root, path, 'index.html'), 'utf8'), {
              scriptingEnabled: false,
            });
            for (const node of index('main [data-blog-article-link]'))
              listed.push(index(node).attr('href'));
          }
          if (
            blog.indexable !== Boolean(posts.length) ||
            JSON.stringify(listed) !== JSON.stringify(posts.map(({ pathname }) => pathname))
          )
            throw new Error(
              'Blog pages must list every published article once and match the indexing state',
            );
          const items = feed('channel > item')
            .map((_, node) => ({
              link: feed(node).find('link').text(),
              title: feed(node).find('title').text(),
              description: feed(node).find('description').text(),
              pubDate: feed(node).find('pubDate').text(),
            }))
            .get();
          const expected = posts.map(({ canonical, heading, description, published }) => ({
            link: canonical,
            title: heading,
            description,
            pubDate: new Date(published).toUTCString(),
          }));
          if (
            JSON.stringify(items) !== JSON.stringify(expected) ||
            feed('channel > link').text() !== `${site}/blog/` ||
            feed('atom\\:link').attr('href') !== `${site}/rss.xml`
          )
            throw new Error('RSS articles and metadata must match the public blog routes');
        }
        for (const [file, body] of Object.entries(output)) {
          await writeFile(join(root, file), body);
        }
        logger.info(
          `Checked ${html.length} HTML pages, ${pages.filter((page) => page.indexable).length} indexable`,
        );
      },
    },
  };
}
