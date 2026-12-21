import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { builtRoutes } from './quality-routes.mjs';

const playwright = ['exec', 'playwright', 'test'];
const defaultRoutes = ['/', '/services/'];
const qualityProfiles = new Map([
  ['design-check', { tags: ['reflow'] }],
  [
    'accessibility-check',
    {
      tags: ['reflow', 'keyboard'],
      homeTag: 'home-accessibility',
      packagesTag: 'packages-accessibility',
      contactTag: 'contact-accessibility',
    },
  ],
  [
    'performance-check',
    {
      tags: ['performance'],
      homeTag: 'home-performance',
      packagesTag: 'packages-performance',
      contactTag: 'contact-performance',
    },
  ],
]);

function normalizeRoute(route) {
  if (['/404', '/404/', '/404.html'].includes(route)) return '/404.html';
  if (route !== '/' && !/^\/[a-z\d_-]+(?:\/[a-z\d_-]+)*\/?$/i.test(route)) {
    throw new Error(`Invalid route ${JSON.stringify(route)}. Use a pathname such as /services/.`);
  }
  return route.endsWith('/') ? route : `${route}/`;
}

function qualityGrep(routes, { tags, homeTag, packagesTag, contactTag }) {
  const selectedRoutes = `(?:^|\\s)(?:${routes.map((route) => route.replaceAll('.', '\\.')).join('|')}) at \\d+px\\s`;
  const patterns = [`${selectedRoutes}.*\\s@(?:${tags.join('|')})(?:\\s|$)`];
  if (homeTag && routes.includes('/')) {
    patterns.push(`(?:^|\\s)@${homeTag}(?:\\s|$)`);
  }
  if (packagesTag && routes.includes('/packages/')) {
    patterns.push(`(?:^|\\s)@${packagesTag}(?:\\s|$)`);
  }
  if (contactTag && routes.includes('/contact/')) {
    patterns.push(`(?:^|\\s)@${contactTag}(?:\\s|$)`);
  }
  return patterns.join('|');
}

export function checkPlan(command, args = [], siteURL = process.env.SITE_URL) {
  if (command === 'fixture-check') {
    if (args.length)
      throw new Error('fixture-check checks the isolated fixtures and takes no routes.');
    return { routes: [], env: {}, commands: [['test:fixtures', '--workers=1']] };
  }
  if (command === 'deployment-check') {
    if (args.length)
      throw new Error('deployment-check checks the whole build and takes no routes.');
    return {
      routes: [],
      env: { SITE_URL: siteURL || 'https://skvisualstudio.com' },
      commands: [
        ['check'],
        ['test'],
        ['test:integration'],
        ['build'],
        [...playwright, '--project=chromium', 'tests/browser/search.spec.js'],
      ],
    };
  }

  const profile = qualityProfiles.get(command);
  if (!profile) throw new Error(`Unknown check ${JSON.stringify(command)}. Use --help.`);

  const routes = args.length ? [...new Set(args.map(normalizeRoute))] : defaultRoutes;
  const commands = [['build']];
  if (command === 'design-check') {
    const journeys = [];
    if (routes.includes('/')) journeys.push('header', 'hero', 'theme');
    if (routes.includes('/404.html')) journeys.push('not-found');
    if (routes.some((route) => route.startsWith('/services/')))
      journeys.push('services', 'service-pages');
    if (routes.includes('/packages/')) journeys.push('packages');
    if (routes.some((route) => route.startsWith('/blog/'))) journeys.push('blog');
    if (routes.includes('/contact/') || routes.includes('/')) journeys.push('contact');
    if (journeys.length) {
      commands.push([
        ...playwright,
        '--project=chromium',
        ...journeys.map((name) => `tests/browser/${name}.spec.js`),
      ]);
    }
  }
  commands.push([
    ...playwright,
    '--project=quality',
    '--workers=1',
    '--grep',
    qualityGrep(routes, profile),
  ]);
  return { routes, env: {}, commands };
}

function run(command, args) {
  const { routes, env, commands } = checkPlan(command, args);
  const scope = routes.length ? routes.join(', ') : env.SITE_URL;
  console.log(scope ? `${command} — ${scope}` : command);
  for (const step of commands) {
    const result = spawnSync('pnpm', step, { stdio: 'inherit', env: { ...process.env, ...env } });
    if (result.error) throw result.error;
    if (result.status !== 0) return result.status ?? 1;
    if (step[0] === 'build' && routes.length) {
      const available = new Set(builtRoutes());
      const missing = routes.filter((route) => !available.has(route));
      if (missing.length) throw new Error(`Routes missing from the build: ${missing.join(', ')}`);
    }
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === '--help' || args.includes('--help')) {
    console.log(`pnpm design-check [path ...]        Responsive checks and relevant Chromium journeys
pnpm accessibility-check [path ...] Axe, reflow and keyboard checks
pnpm performance-check [path ...]   Lab performance budgets
pnpm fixture-check                  Browser checks on the isolated fixture site
pnpm deployment-check               Local production build and discovery checks
pnpm verify                         Full local verification suite

Page checks default to / and /services/. Example: pnpm design-check /services/london/`);
  } else {
    try {
      process.exitCode = run(command, args[0] === '--' ? args.slice(1) : args);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
