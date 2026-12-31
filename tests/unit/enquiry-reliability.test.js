import { describe, expect, it, vi } from 'vitest';
import { backend } from '../support/apps-script.js';

const day = 86400000;
const id = (n) => `12a34212-ade1-45bc-bc26-${String(n).padStart(12, '0')}`;
const input = {
  submissionId: id(1),
  name: 'Test Person',
  email: 'visitor@example.org',
  phone: '+44 123 456 789',
  service: 'Branding & Design',
  message: 'A dummy enquiry.',
  website: '',
  mode: 'json',
};
const start = () => backend(vi.fn);
const migrated = () => {
  const app = start();
  app.script.migrateCrm_();
  return app;
};
const lastRow = ({ rows }) =>
  Object.fromEntries(rows[0].map((heading, i) => [heading, rows.at(-1)[i]]));
const uncertain = { saved: false, reason: 'uncertain' };
const fail = () => {
  throw Error('Service error for visitor@example.org');
};
const lose =
  (original) =>
  (...args) => {
    original(...args);
    throw Error('Response lost');
  };

describe('saving under failure', () => {
  it.each([
    ['configuration', (app) => (app.properties.SHEET_ID = '')],
    ['original headings', (app) => (app.rows[0][3] = 'Full name')],
    ['reading the tab', (app) => app.values.batchGet.mockImplementationOnce(fail)],
    ['the lock', (app) => app.lock.waitLock.mockImplementationOnce(fail)],
    ['the write', (app) => app.values.append.mockImplementationOnce(fail)],
  ])('reports uncertainty and logs no customer details when %s fails', (_, breakIt) => {
    const app = start();
    breakIt(app);
    expect(app.submit(input)).toEqual(uncertain);
    expect(app.rows).toHaveLength(1);
    expect(app.emails).toHaveLength(0);
    expect(app.logs).toEqual([['error', expect.stringMatching(/^Enquiry not confirmed/)]]);
    expect(JSON.stringify(app.logs)).not.toMatch(/visitor|Test Person|dummy|123 456|private-id/);
  });

  it('never drops attribution silently when the headings cannot be read', () => {
    const app = migrated();
    const tracking = JSON.stringify({ type: 'contact', consent: 'granted', path: '/contact/' });
    app.values.batchGet.mockImplementationOnce(fail);
    expect(app.submit({ ...input, tracking })).toEqual(uncertain);
    expect(app.submit({ ...input, tracking }).saved).toBe(true);
    expect(lastRow(app)['Attribution consent']).toBe('granted');
  });

  it('confirms and notifies when the row was saved but the response was lost', () => {
    const app = migrated();
    app.values.append.mockImplementationOnce(lose(app.values.append.getMockImplementation()));
    const receipt = app.submit(input);
    expect(receipt).toMatchObject({ saved: true, reference: app.rows[1][1] });
    expect(app.rows).toHaveLength(2);
    expect(app.rows[1][8]).toBe('SENT');
    expect(app.submit(input)).toEqual(receipt);
    expect(app.emails).toHaveLength(1);
  });

  it('keeps an unverifiable save unconfirmed, then finds it on retry without a second row', () => {
    const app = start();
    app.values.append.mockImplementationOnce(lose(app.values.append.getMockImplementation()));
    app.values.get.mockImplementationOnce(fail);
    expect(app.submit(input)).toEqual(uncertain);
    expect(app.submit(input)).toMatchObject({ saved: true, reference: app.rows[1][1] });
    expect(app.rows).toHaveLength(2);
    // The email state is unknown to the retry, so the owner reviews the row.
    expect(app.emails).toHaveLength(0);
    expect(app.script.checkCrm_().notifications.SENDING).toBe(1);
  });

  it('serialises simultaneous submissions and lets the blocked visitor retry', () => {
    const app = start();
    const second = { ...input, submissionId: id(2), email: 'second@example.org' };
    let blocked;
    app.sendEmail.mockImplementationOnce(() => {
      blocked = app.submit(second);
    });
    expect(app.submit(input).saved).toBe(true);
    expect(blocked).toEqual(uncertain);
    expect(app.rows).toHaveLength(2);
    expect(app.submit(second).saved).toBe(true);
    expect(app.rows.map((row) => row[0]).slice(1)).toEqual([id(1), id(2)]);
  });

  it('rejects changed details under an existing ID without altering the row', () => {
    const app = start();
    app.submit(input);
    const before = structuredClone(app.rows);
    for (const change of [{ name: 'Other' }, { phone: '+44 000 000 000' }, { message: 'New' }])
      expect(app.submit({ ...input, ...change })).toEqual({ saved: false, reason: 'conflict' });
    expect(app.rows).toEqual(before);
    expect(app.emails).toHaveLength(1);
  });

  it('ignores rows added by hand when applying the submission limits', () => {
    const app = start();
    // Dates typed into a sheet are read back as whole numbers.
    for (let n = 0; n < 35; n++) app.rows.push(['', '', 46022 + n, 'Manual lead']);
    app.rows.push([], ['', '', new Date().toISOString()], ['', '', '12/31/2099', '', 5]);
    expect(app.submit(input).saved).toBe(true);
  });

  it('limits all visitors to 30 new enquiries in ten minutes and still honours retries', () => {
    const app = start();
    for (let n = 1; n <= 30; n++)
      app.submit({ ...input, submissionId: id(n), email: `visitor${n}@example.org` });
    const next = { ...input, submissionId: id(31), email: 'late@example.org' };
    expect(app.submit(next)).toEqual({ saved: false, reason: 'limited' });
    expect(app.submit({ ...input, email: 'visitor1@example.org' }).saved).toBe(true);
    for (const row of app.rows.slice(1)) row[2] = new Date(Date.now() - 601000).toISOString();
    expect(app.submit(next).saved).toBe(true);
  });

  it('accepts international numbers pasted with invisible formatting', () => {
    const numbers = {
      '+44\u00a0123\u202f456 789': '+44 123 456 789',
      '\u202a+92 300 1234567\u202c': '+92 300 1234567',
      '+1 (415) 555-0100': '+1 (415) 555-0100',
      '+61 2 5550 1234': '+61 2 5550 1234',
      '001.604.555.0100': '001.604.555.0100',
    };
    for (const [phone, saved] of Object.entries(numbers)) {
      const app = start();
      expect(app.submit({ ...input, phone }).saved).toBe(true);
      expect(app.submit({ ...input, phone }).saved).toBe(true);
      expect(app.rows[1][5]).toBe(saved);
    }
    expect(start().submit({ ...input, phone: '+44 123 456 789 ext 1' }).reason).toBe('invalid');
  });

  it('rejects repeated, missing and malformed fields before opening the sheet', () => {
    const app = start();
    app.values.batchGet.mockClear();
    const parameters = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, [v]]));
    const { name: _, ...unnamed } = parameters;
    for (const params of [
      undefined,
      {},
      unnamed,
      { ...parameters, email: ['a@example.org', 'b@example.org'] },
      { ...parameters, tracking: ['{}', '{}'] },
      { ...parameters, tracking: ['x'.repeat(4097)] },
      { ...parameters, mode: ['text'] },
      { ...parameters, Notification: ['SENT'] },
    ])
      expect(app.script.doPost({ parameters: params })).toEqual({
        saved: false,
        reason: 'invalid',
      });
    expect(app.values.batchGet).not.toHaveBeenCalled();
  });
});

describe('notification recovery', () => {
  const withFailures = (count) => {
    const app = start();
    app.sendEmail.mockImplementation(fail);
    for (let n = 1; n <= count; n++)
      app.submit({ ...input, submissionId: id(n), email: `visitor${n}@example.org` });
    app.sendEmail.mockImplementation((email) => app.emails.push(email));
    return app;
  };
  const statuses = ({ rows }) => rows.slice(1).map((row) => row[8]);

  it('stops when the daily quota runs out and finishes on a later run', () => {
    const app = withFailures(3);
    expect(statuses(app)).toEqual(['FAILED', 'FAILED', 'FAILED']);
    app.quota.mockReturnValueOnce(1).mockReturnValueOnce(0);
    app.script.retryFailedNotifications_();
    expect(statuses(app)).toEqual(['SENT', 'FAILED', 'FAILED']);
    app.script.retryFailedNotifications_();
    expect(statuses(app)).toEqual(['SENT', 'SENT', 'SENT']);
    expect(app.emails.map(({ replyTo }) => replyTo)).toEqual([
      'visitor1@example.org',
      'visitor2@example.org',
      'visitor3@example.org',
    ]);
    expect(app.logs.at(-1)).toEqual(['log', 'Retried 2 of 2 failed notifications.']);
  });

  it('releases the lock between notifications so new enquiries can be saved', () => {
    const app = withFailures(2);
    const { releaseLock } = app.lock;
    const release = releaseLock.getMockImplementation();
    const receipts = [];
    releaseLock.mockImplementation(() => {
      release();
      releaseLock.mockImplementation(release);
      receipts.push(app.submit({ ...input, submissionId: id(8), email: 'during@example.org' }));
    });
    app.script.retryFailedNotifications_();
    expect(receipts).toEqual([expect.objectContaining({ saved: true })]);
    expect(statuses(app)).toEqual(['SENT', 'SENT', 'SENT']);
  });

  it('records each status against the right enquiry when rows move during sending', () => {
    const app = withFailures(2);
    app.sendEmail.mockImplementationOnce(() => {
      const [top, first, second] = app.rows;
      app.rows.splice(0, 3, top, second, first);
    });
    app.script.retryFailedNotifications_();
    expect(app.rows.slice(1).map((row) => [row[0], row[8]])).toEqual([
      [id(2), 'SENT'],
      [id(1), 'SENT'],
    ]);
    expect(app.sendEmail).toHaveBeenCalledTimes(4);
  });

  it('leaves an interrupted status update for review instead of sending twice', () => {
    const app = withFailures(1);
    app.values.get.mockImplementationOnce(fail);
    expect(() => app.script.retryFailedNotifications_()).toThrow();
    expect(statuses(app)).toEqual(['SENDING']);
    app.script.retryFailedNotifications_();
    expect(app.emails).toHaveLength(1);
  });

  it('confirms a saved enquiry when its notification fails', () => {
    const app = start();
    app.sendEmail.mockImplementationOnce(fail);
    expect(app.submit(input).saved).toBe(true);
    expect(app.rows[1][8]).toBe('FAILED');
    expect(app.submit(input).saved).toBe(true);
    expect(app.rows).toHaveLength(2);
  });
});

describe('attribution in the CRM row', () => {
  const now = Date.now();
  const first = {
    time: now - 5 * day,
    landing: '/services/',
    referrer: 'news.example.org',
    params: { utm_source: 'newsletter', utm_medium: 'email' },
  };
  const last = {
    time: now - day,
    landing: '/services/seo-ai-search/texas/',
    referrer: 'google.com',
    params: {
      gclid: 'TEST-click_1',
      gbraid: 'TEST-gbraid',
      wbraid: 'TEST-wbraid',
      utm_source: 'google',
      utm_medium: 'paid',
      utm_campaign: 'spring sale',
      utm_id: 'spring-1',
      utm_term: 'seo help',
      utm_content: 'advert-a',
      campaignid: '42',
      adgroupid: '43',
      keyword: 'seo texas',
      matchtype: 'e',
      device: 'm',
      network: 'g',
      creative: '44',
    },
  };
  const tracking = {
    type: 'meeting',
    consent: 'granted',
    path: '/services/seo-ai-search/texas/',
    market: 'usa',
    location: 'texas',
    category: 'digital-marketing',
    plan: 'Essential',
    campaign: { first, last },
  };
  const save = (changes = {}) => {
    const app = migrated();
    const receipt = app.submit({
      ...input,
      tracking: JSON.stringify({ ...tracking, ...changes }),
    });
    return { app, receipt, row: lastRow(app) };
  };

  it('writes every permitted value to its own column', () => {
    const { row } = save();
    expect(Object.fromEntries(Object.entries(row).slice(9))).toEqual({
      'Enquiry type': 'meeting',
      'Original landing page': '/services/',
      'Conversion page': '/services/seo-ai-search/texas/',
      'Referring domain': 'google.com',
      'Traffic source': 'google',
      'Traffic medium': 'cpc',
      'Campaign name': 'spring sale',
      'Campaign ID': '42',
      'Ad group ID': '43',
      Keyword: 'seo texas',
      'Match type': 'e',
      Device: 'm',
      Network: 'g',
      'Creative ID': '44',
      GCLID: 'TEST-click_1',
      GBRAID: 'TEST-gbraid',
      WBRAID: 'TEST-wbraid',
      'UTM parameters': JSON.stringify({
        utm_source: 'google',
        utm_medium: 'paid',
        utm_campaign: 'spring sale',
        utm_id: 'spring-1',
        utm_term: 'seo help',
        utm_content: 'advert-a',
      }),
      'First touch': JSON.stringify(first),
      'Last non-direct touch': JSON.stringify(last),
      'Selected service': 'Branding & Design',
      'Package category': 'digital-marketing',
      'Selected package': 'Essential',
      'Target market': 'usa',
      Location: 'texas',
      'Attribution consent': 'granted',
      'Attribution timestamp (UTC)': new Date(last.time).toISOString(),
      'Lead status': 'New',
      'Qualified date': '',
      'Proposal date': '',
      'Won or lost date': '',
      'Customer value': '',
      Currency: '',
      'Lost reason': '',
      'Offline conversion import status': '',
    });
  });

  it.each([
    ['a visitor clock running fast', { first: { ...first, time: now + 3600000 } }, ''],
    ['an expired campaign', { first: { ...first, time: now - 31 * day } }, ''],
    [
      'an expired first visit with a current last visit',
      { first: { ...first, time: now - 31 * day }, last },
      'TEST-click_1',
    ],
    [
      'a current first visit with a future last visit',
      { first, last: { ...last, time: now + 3600000 } },
      '',
    ],
  ])('keeps the enquiry and drops only the unusable touch for %s', (_, campaign, gclid) => {
    const { receipt, row } = save({ campaign });
    expect(receipt.saved).toBe(true);
    expect(row).toMatchObject({ GCLID: gclid, 'Attribution consent': 'granted' });
    expect(JSON.stringify(row)).not.toContain(String(now + 3600000));
    expect(JSON.stringify(row)).not.toContain(String(now - 31 * day));
  });

  it('still rejects malformed touches whatever their age', () => {
    for (const campaign of [
      { first: { ...first, time: 'yesterday' } },
      { first: { ...first, time: now - 31 * day, params: { keyword: '=1+1' } } },
      { first, last: { ...last, referrer: 'https://example.org/?q=private' } },
      { first, owner: 'x' },
      { last },
    ])
      expect(save({ campaign }).receipt).toEqual({ saved: false, reason: 'invalid' });
  });

  it('lets no request set a sales, notification or internal field', () => {
    for (const field of [
      'Lead status',
      'leadStatus',
      'status',
      'Customer value',
      'Qualified date',
      'Proposal date',
      'Won or lost date',
      'Lost reason',
      'Currency',
      'Offline conversion import status',
      'Notification',
      'reference',
      '__proto__',
    ]) {
      const app = migrated();
      const raw = JSON.stringify(tracking).replace('{', `{${JSON.stringify(field)}:"Won",`);
      expect(app.submit({ ...input, tracking: raw }).reason).toBe('invalid');
      const parameters = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, [v]]));
      Object.defineProperty(parameters, field, { value: ['Won'], enumerable: true });
      expect(app.script.doPost({ parameters }).reason).toBe('invalid');
      expect(app.rows).toHaveLength(1);
    }
  });

  it('keeps campaign details out of the notification email', () => {
    const { app } = save();
    expect(JSON.stringify(app.emails)).not.toMatch(/TEST-|spring|newsletter|granted/);
  });
});
