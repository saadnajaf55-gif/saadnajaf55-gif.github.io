import { expect, it } from 'vitest';
import { load } from 'cheerio';
import { auditMarkup, checkPerformance, limits } from '../../scripts/quality.mjs';

function audit(content, viewport = 'width=device-width, initial-scale=1') {
  const html = `<meta name="viewport" content="${viewport}"><main id="main">${content}</main>`;
  return auditMarkup('/', load(html), Buffer.byteLength(html));
}

it('allows responsive pages with reserved media space and deferred scripts', () => {
  expect(() =>
    audit('<img width="120" height="80" alt=""><script src="/a.js" defer></script>'),
  ).not.toThrow();
});

it.each([
  ['<a tabindex="1">Link</a>', /tabindex/],
  ['<div id="main"></div>', /duplicate id/],
  ['<img alt="Test" width="10">', /dimensions/],
  ['<video width="0" height="10"></video>', /dimensions/],
  ['<img width="10" height="8" alt="" fetchpriority="high" loading="lazy">', /lazy/],
  ['<script src="/a.js"></script>', /blocking/],
  ['x'.repeat(102400), /HTML/],
])('rejects unsafe output (%#)', (html, error) => {
  expect(() => audit(html)).toThrow(error);
});

it.each(['user-scalable=no', 'maximum-scale=1', 'user-scalable = 0'])('rejects %s', (directive) => {
  expect(() => audit('', 'width=device-width, ' + directive)).toThrow(/zoom/);
});

it('requires an LCP measurement now that the header supplies an image', () => {
  expect(limits).toMatchObject({ LCP: 2500, CLS: 0.1, INP: 200 });
  expect(() => checkPerformance(limits)).not.toThrow();
  expect(() => checkPerformance({ ...limits, LCP: null })).toThrow(/LCP/);
});

it.each(['LCP', 'INP', 'CLS', 'jsBytes', 'cssBytes', 'totalBytes'])(
  'enforces the %s budget',
  (key) => {
    expect(() => checkPerformance({ ...limits, [key]: limits[key] + 1 })).toThrow(key);
    expect(() => checkPerformance({ ...limits, [key]: undefined })).toThrow(key);
  },
);
