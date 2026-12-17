import config from '../../playwright.config.mjs';

// Run from tests/fixtures so the same route checks inspect the isolated content build.
export default {
  ...config,
  projects: [{ name: 'fixture', testDir: '../quality', use: { browserName: 'chromium' } }],
  webServer: { ...config.webServer, command: 'node ../preview.mjs' },
};
