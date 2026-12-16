import assert from 'node:assert/strict';

// The byte limits are project budgets. The timing limits mirror the good Web Vitals thresholds.
export const limits = Object.freeze({
  LCP: 2500,
  INP: 200,
  CLS: 0.1,
  jsBytes: 100 * 1024,
  cssBytes: 64 * 1024,
  totalBytes: 1024 * 1024,
});

export function checkPerformance(measurements) {
  for (const [name, limit] of Object.entries(limits)) {
    const value = measurements[name];
    assert(Number.isFinite(value) && value >= 0, `Missing or invalid ${name} measurement`);
    assert(value <= limit, `${name} measured ${value}, budget ${limit}`);
  }
}

export function auditMarkup(path, $, htmlBytes) {
  const check = (condition, message) => assert(condition, `${path} — ${message}`);
  check(htmlBytes <= 100 * 1024, 'HTML exceeds 100 KiB');
  const viewport = $('head meta[name="viewport" i]');
  const content = viewport.attr('content') ?? '';
  check(
    viewport.length === 1 && /width\s*=\s*device-width/i.test(content),
    'Use a responsive viewport',
  );
  check(!/maximum-scale\s*=|user-scalable\s*=\s*(no|0)/i.test(content), 'Allow browser zoom');
  check($('main').length === 1, 'Provide one main landmark');

  const ids = new Set();
  for (const element of $('[id]')) {
    const id = $(element).attr('id');
    check(!ids.has(id), `duplicate id "${id}"`);
    ids.add(id);
  }
  for (const element of $('[tabindex]')) {
    check(Number($(element).attr('tabindex')) <= 0, 'Avoid positive tabindex');
  }
  for (const media of $('img,video,iframe')) {
    const element = $(media);
    const sized = ['width', 'height'].every((key) => /^[1-9]\d*$/.test(element.attr(key)));
    check(
      sized,
      `Reserve dimensions for ${element.attr('src') || media.name} with width and height`,
    );
  }
  check(
    !$('[loading="lazy" i][fetchpriority="high" i]').length,
    'Do not lazy-load high priority content',
  );
  check(
    !$('script[src]:not([defer],[async],[type="module" i])').length,
    'Avoid parser-blocking external scripts',
  );
}
