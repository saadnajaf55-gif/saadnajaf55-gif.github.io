import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4323';
// Playwright clears its output directory at startup. Workers inherit the run ID
// so they use the same directory as their runner without sharing it across invocations.
const inheritedRunId = process.env.SKVS_PLAYWRIGHT_RUN_ID ?? '';
const runId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(inheritedRunId)
  ? inheritedRunId
  : randomUUID();
process.env.SKVS_PLAYWRIGHT_RUN_ID = runId;
const runFolder = `run-${runId}`;

export default defineConfig({
  testDir: 'tests/browser',
  outputDir: resolve('test-results', runFolder),
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: resolve('playwright-report', runFolder) }],
  ],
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
