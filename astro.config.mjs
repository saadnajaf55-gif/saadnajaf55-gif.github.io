import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { siteOrigin } from './src/lib/search.js';
import { searchIntegration } from './scripts/search-integration.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import markdownTables from './scripts/markdown-tables.mjs';

const site = siteOrigin(process.env.SITE_URL);

export default defineConfig({
  site,
  integrations: [searchIntegration(site)],
  markdown: { processor: satteri({ hastPlugins: [markdownTables] }) },
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
