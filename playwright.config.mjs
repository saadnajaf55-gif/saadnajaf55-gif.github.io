import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4323';

export default defineConfig({
  testDir: 'tests/browser',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: 'pnpm build && node tests/preview.mjs',
    url: baseURL,
  },
  projects: ['chromium', 'webkit', 'firefox'].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
});
