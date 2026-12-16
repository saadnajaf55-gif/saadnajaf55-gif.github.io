import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { siteOrigin } from './src/lib/search.js';
import { searchIntegration } from './scripts/search-integration.mjs';

const site = siteOrigin(process.env.SITE_URL);

export default defineConfig({
  site,
  integrations: [searchIntegration(site)],
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
