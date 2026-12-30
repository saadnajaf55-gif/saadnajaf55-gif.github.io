// Simulate an enabled production build on loopback. All external requests are intercepted.
export async function simulatedMeasurement(page, { blocked = false, crm = true } = {}) {
  const requests = [];
  await page.context().route('https://**/*', (route) => route.abort());
  await page.context().route('https://www.googletagmanager.com/**', (route) => {
    requests.push(route.request().url());
    return blocked
      ? route.abort()
      : route.fulfill({ contentType: 'application/javascript', body: 'window.testGtm = true;' });
  });
  await page.route('**/*', async (route) => {
    const origin = new URL(route.request().url()).origin;
    if (
      route.request().resourceType() !== 'document' ||
      !/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
    )
      return route.fallback();
    const response = await route.fetch();
    const html = (await response.text())
      .replace(/(<link rel="canonical" href=")https:\/\/[^/]+/, '$1' + origin)
      .replace(
        /data-measurement(?:="[^"]*")?/,
        'data-measurement="GTM-TEST" data-values="campaignid,keyword"' +
          (crm ? ' data-crm="2"' : ''),
      );
    await route.fulfill({ response, body: html });
  });
  return requests;
}
export const events = (page) =>
  page.evaluate(() => window.dataLayer?.filter((item) => item.event) ?? []);
export const settings = (page) => page.getByRole('button', { name: 'Cookie settings' });
export const consent = (page) => page.getByRole('dialog', { name: 'Cookie settings' });
