import { readFileSync } from 'node:fs';

const library = readFileSync(
  new URL('web-vitals.iife.js', import.meta.resolve('web-vitals')),
  'utf8',
);

// Keep measurement code outside the site's JS bundle.
export async function measurePage(page, route, interact = toggleTheme) {
  const bytes = { jsBytes: 0, cssBytes: 0, totalBytes: 0 };
  const session = await page.context().newCDPSession(page);
  const types = new Map();
  session.on('Network.responseReceived', ({ requestId, type }) => types.set(requestId, type));
  session.on('Network.dataReceived', ({ requestId, dataLength }) => {
    bytes.totalBytes += dataLength;
    const type = types.get(requestId);
    if (type === 'Script') bytes.jsBytes += dataLength;
    if (type === 'Stylesheet') bytes.cssBytes += dataLength;
  });
  await session.send('Network.enable');
  if (page.viewportSize().width <= 480) {
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 200000,
      uploadThroughput: 93750,
    });
  }
  await page.addInitScript({
    content: `${library}
    window.labVitals = { LCP: null };
    for (const observe of [webVitals.onLCP, webVitals.onCLS, webVitals.onINP]) {
      observe(({ name, value }) => { window.labVitals[name] = value; }, { reportAllChanges: true });
    }
  `,
  });
  await page.goto(route);
  await page.evaluate(() => document.fonts.ready);
  // Allow late content to paint before the first interaction finalises LCP.
  await page.waitForFunction(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    return performance.now() >= navigation.loadEventEnd + 1000;
  });
  await interact(page);
  await page.waitForFunction(() => window.labVitals.INP !== undefined);
  const { metrics, scripts, styles } = await page.evaluate(() => {
    const size = (selector) =>
      Array.from(document.querySelectorAll(selector)).reduce(
        (sum, node) => sum + new TextEncoder().encode(node.textContent).length,
        0,
      );
    return {
      metrics: window.labVitals,
      scripts: size('script:not([src],[type="application/ld+json"])'),
      styles: size('style'),
    };
  });
  if (!bytes.totalBytes) throw new Error('No response bytes recorded for ' + route);
  bytes.jsBytes += scripts;
  bytes.cssBytes += styles;
  return { ...metrics, ...bytes };
}

async function toggleTheme(page) {
  await page.getByRole('button', { name: 'Dark mode', exact: true }).click();
}
