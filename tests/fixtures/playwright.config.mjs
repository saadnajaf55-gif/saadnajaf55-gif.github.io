import config from '../../playwright.config.mjs';
import { resolve } from 'node:path';

// Run from tests/fixtures so the same route checks inspect the isolated content build.
export default {
  ...config,
  outputDir: resolve('test-results'),
  reporter: [['list'], ['html', { open: 'never', outputFolder: resolve('playwright-report') }]],
  projects: [{ name: 'fixture', testDir: '../quality', use: { browserName: 'chromium' } }],
  webServer: { ...config.webServer, command: 'node ../preview.mjs' },
};
