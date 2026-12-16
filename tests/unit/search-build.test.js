import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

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
  expect(read('llms.txt')).toContain('SK Visual Studio designs graphics, videos and websites.');
  expect(read('services/index.html')).toContain('https://studio.example/services/#webpage');
}, 15000);
