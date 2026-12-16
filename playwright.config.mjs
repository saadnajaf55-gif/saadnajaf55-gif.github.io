import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4323';

export default defineConfig({
  testDir: 'tests/browser',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: 'node tests/preview.mjs',
    url: baseURL,
  },
  projects: [
    ...['chromium', 'webkit', 'firefox'].map((browserName) => ({
      name: browserName,
      use: { browserName },
    })),
    { name: 'quality', testDir: 'tests/quality', use: { browserName: 'chromium' } },
  ],
});
