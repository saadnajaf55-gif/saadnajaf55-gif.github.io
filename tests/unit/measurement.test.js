import { expect, it, vi } from 'vitest';
import {
  readChoice,
  saveChoice,
  googleConsent,
  denied,
  containerId,
  consentKey,
  lifetime,
} from '../../src/lib/measurement/consent';
import {
  capture,
  currentCampaign,
  forgetCampaign,
  parseCampaign,
  campaignKey,
  campaignLifetime,
} from '../../src/lib/measurement/attribution';
import { eventData, once, eventNames } from '../../src/lib/measurement/events';
import { setupMeasurement } from '../../src/lib/measurement/runtime';

it('registers only one set of listeners when the same consent panel is initialised twice', () => {
  const button = {};
  const panel = {
    querySelector: () => ({}),
    addEventListener: vi.fn(),
    showModal: vi.fn(),
  };
  const doc = {
    cookie: '',
    referrer: '',
    addEventListener: vi.fn(),
    querySelector(selector) {
      if (selector === '[data-measurement]') return { dataset: { measurement: 'GTM-TEST' } };
      if (selector === '[data-cookie-settings]') return button;
      if (selector === 'link[rel=canonical]') return { href: 'https://example.test/' };
      return null;
    },
  };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('window', { addEventListener: vi.fn() });
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('location', new URL('https://example.test/'));
  try {
    setupMeasurement(panel);
    setupMeasurement(panel);
    expect(panel.showModal).toHaveBeenCalledTimes(1);
    expect(doc.addEventListener.mock.calls.map(([type]) => type)).toEqual(['click']);
    expect(window.addEventListener.mock.calls.map(([type]) => type)).toEqual([
      'focus',
      'storage',
      'pageshow',
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}
it('defaults to denied, persists explicit choices and renews on policy change or expiry', () => {
  const store = storage();
  const now = Date.now();
  expect(readChoice(store)).toBeUndefined();
  expect(Object.values(googleConsent(denied))).toEqual(Array(4).fill('denied'));
  const choice = { analytics: true, advertising: false };
  saveChoice(store, choice, now);
  expect(readChoice(store, now)).toEqual(choice);
  expect(readChoice(store, now - 1)).toBeUndefined();
  expect(readChoice(store, now + lifetime)).toBeUndefined();
  store.setItem(consentKey, JSON.stringify({ ...choice, time: now, version: 0 }));
  expect(readChoice(store, now)).toBeUndefined();
  expect(googleConsent({ analytics: false, advertising: true })).toEqual({
    analytics_storage: 'denied',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'denied',
  });
});
it('requires a valid public GTM ID and explicit production opt-in', () => {
  for (const id of ['', 'G-12345', 'GTM-1234?x', 'GTM-1234/abc', undefined])
    expect(containerId('enabled', id, true)).toBe('');
  expect(containerId('enabled', 'GTM-TEST', false)).toBe('');
  expect(containerId(undefined, 'GTM-TEST', true)).toBe('');
  expect(containerId('enabled', 'GTM-TEST', true)).toBe('GTM-TEST');
});
it('rejects duplicate, malformed, identifying and formula-like campaign data', () => {
  const valid =
    'gclid=abcDEF123&gbraid=123456&wbraid=abcdef&utm_source=google&utm_medium=cpc&utm_campaign=local-seo&utm_id=abc&utm_term=seo&utm_content=ad1&campaignid=1&adgroupid=2&keyword=seo+bournemouth&matchtype=e&device=m&network=g&creative=3';
  expect(Object.keys(parseCampaign(valid))).toHaveLength(16);
  expect(parseCampaign(valid, [])).not.toHaveProperty('keyword');
  expect(
    parseCampaign(
      'gclid=short&utm_source=a&utm_source=b&utm_medium=%3D1&utm_id=%2B92333445544&utm_term=me%40example.org&utm_campaign=a%26b&utm_content=123456789&keyword=1-2-3-4-5-6-7&campaignid=abc&adgroupid=-1&device=z&creative=123456789012345678901',
    ),
  ).toEqual({});
  expect(parseCampaign('utm_source=' + 'x'.repeat(4100))).toEqual({});
});
it('retains first and last non-direct touches across internal and direct visits and drops expired data', () => {
  const store = storage();
  const now = Date.now();
  const site = 'https://studio.example';
  const first = capture(
    store,
    new URL(site + '/services/?utm_source=search'),
    'https://google.com/?name=private',
    undefined,
    now,
  );
  const last = capture(
    store,
    new URL(site + '/packages/?gclid=abc123'),
    site + '/services/',
    undefined,
    now + 1,
  );
  expect(last.first).toEqual(first.first);
  expect(first.first.referrer).toBe('google.com');
  expect(last.last.params.gclid).toBe('abc123');
  expect(capture(store, new URL(site + '/contact/'), '', undefined, now + 2)).toEqual(last);
  expect(
    capture(store, new URL(site + '/contact/'), '', undefined, now + campaignLifetime + 1).last,
  ).toBeUndefined();
  expect(currentCampaign(last, now + campaignLifetime + 1)).toBeUndefined();
  forgetCampaign(store);
  expect(store.getItem(campaignKey)).toBeUndefined();
});
it('keeps the full campaign when the same click is seen again on reload', () => {
  const store = storage();
  const now = Date.now();
  const page = 'https://studio.example/services/';
  const landing = new URL(page + '?gclid=abc123&utm_campaign=summer&campaignid=42');
  const original = capture(store, landing, 'https://google.com/', undefined, now);
  const reload = new URL(page + '?gclid=abc123');
  expect(capture(store, reload, '', undefined, now + 1000)).toEqual(original);
  const next = capture(store, new URL(page + '?gclid=def456'), '', undefined, now + 2000);
  expect(next.first).toEqual(original.first);
  expect(next.last).toMatchObject({ time: now + 2000, params: { gclid: 'def456' } });
  // Without a click ID, a repeated label is a new visit.
  const labelled = new URL(page + '?utm_campaign=summer');
  capture(store, labelled, '', undefined, now + 3000);
  expect(capture(store, labelled, '', undefined, now + 4000).last.time).toBe(now + 4000);
});
it('keeps the largest permitted attribution within the request limit', () => {
  const long = 'a'.repeat(80);
  const params = Object.fromEntries([
    ...['gclid', 'gbraid', 'wbraid'].map((key) => [key, 'b'.repeat(128)]),
    ...['source', 'medium', 'campaign', 'id', 'term', 'content'].map((key) => ['utm_' + key, long]),
    ...['campaignid', 'adgroupid', 'creative'].map((key) => [key, '1'.repeat(20)]),
    ...Object.entries({ keyword: long, matchtype: 'e', device: 'm', network: 'abc' }),
  ]);
  const path = '/' + ('p'.repeat(48) + '/').repeat(4);
  const url = new URL('https://studio.example' + path + '?' + new URLSearchParams(params));
  const referrer = 'https://' + 'r'.repeat(110) + '.example/';
  const { first } = capture(storage(), url, referrer);
  expect(Object.keys(first.params)).toHaveLength(16);
  const tracking = { type: 'meeting', consent: 'granted', path, campaign: { first, last: first } };
  // Leaves room for the market, location and package labels.
  expect(JSON.stringify(tracking).length).toBeLessThan(4096 - 200);
});
it('works when browser storage is blocked', () => {
  const blocked = {
    getItem: vi.fn(() => {
      throw Error();
    }),
    setItem: vi.fn(() => {
      throw Error();
    }),
    removeItem: vi.fn(() => {
      throw Error();
    }),
  };
  expect(readChoice(blocked)).toBeUndefined();
  expect(saveChoice(blocked, denied)).toBe(false);
  expect(
    capture(blocked, new URL('https://studio.example/?utm_source=google'), '').first.params,
  ).toEqual({ utm_source: 'google' });
  expect(() => forgetCampaign(blocked)).not.toThrow();
});
it('emits only whitelisted fields and deduplicates opaque IDs', () => {
  const id = crypto.randomUUID();
  const data = eventData('generate_lead', '/contact/', {
    id,
    service: 'Branding & Design',
    form: 'contact',
    name: 'Private',
    email: 'private@example.org',
    phone: '1234567890',
    message: 'Hello',
    category: 'bad@foo.org',
    plan: '1234',
  });
  expect(data).toMatchObject({
    service_id: 'branding-design',
    event_id: id,
    package_name: null,
    package_category: null,
  });
  expect(JSON.stringify(data)).not.toMatch(/Private|example.org|1234567890|Hello/);
  expect(eventData('generate_lead', '/contact/', { id: 'bad' })).toBeUndefined();
  expect(eventData('generate_lead', '/contact/', { form: 'meeting', id })).toBeUndefined();
  expect(eventData('meeting_request_submitted', '/', { form: 'contact', id })).toBeUndefined();
  expect(eventData('view_service', '/contact/?email=x')).toBeUndefined();
  expect(eventNames).toHaveLength(12);
  const store = storage();
  expect(once(id, store)).toBe(true);
  expect(once(id, store)).toBe(false);
});
