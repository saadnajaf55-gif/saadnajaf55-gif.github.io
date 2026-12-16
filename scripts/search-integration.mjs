import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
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
        const output = discoveryFiles(site, pages);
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
