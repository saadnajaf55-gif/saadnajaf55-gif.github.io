import { execFileSync } from 'node:child_process';
import { dirname, relative, resolve } from 'node:path';
import { expect, it } from 'vitest';

function readConfig(directory, runId) {
  const env = { ...process.env };
  delete env.SKVS_PLAYWRIGHT_RUN_ID;
  if (runId) env.SKVS_PLAYWRIGHT_RUN_ID = runId;
  return JSON.parse(
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import config from './playwright.config.mjs';
const [, options] = config.reporter.find(([name]) => name === 'html');
console.log(JSON.stringify({ output: config.outputDir, report: options.outputFolder, runId: process.env.SKVS_PLAYWRIGHT_RUN_ID }));`,
      ],
      { cwd: directory, env, encoding: 'utf8' },
    ),
  );
}

it.each(['.', 'tests/fixtures'])('isolates Playwright runs in %s', (directory) => {
  const root = resolve(directory);
  const first = readConfig(root);
  const second = readConfig(root);
  expect(first.output).toBeDefined();
  expect(first.report).toBeDefined();
  expect(first.output).not.toBe(second.output);
  expect(first.report).not.toBe(second.report);
  expect(relative(root, dirname(first.output))).toBe('test-results');
  expect(relative(root, dirname(first.report))).toBe('playwright-report');
  expect(readConfig(root, first.runId)).toEqual(first);
});
