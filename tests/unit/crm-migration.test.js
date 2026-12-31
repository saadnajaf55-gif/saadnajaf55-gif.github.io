import { describe, expect, it, vi } from 'vitest';
import { backend } from '../support/apps-script.js';
import { formula } from '../support/spreadsheet.js';

const headings = [
  'Submission ID',
  'Reference',
  'Submitted (UTC)',
  'Name',
  'Email',
  'Phone',
  'Service',
  'Message',
  'Notification',
];
const crmHeadings = [
  'Enquiry type',
  'Original landing page',
  'Conversion page',
  'Referring domain',
  'Traffic source',
  'Traffic medium',
  'Campaign name',
  'Campaign ID',
  'Ad group ID',
  'Keyword',
  'Match type',
  'Device',
  'Network',
  'Creative ID',
  'GCLID',
  'GBRAID',
  'WBRAID',
  'UTM parameters',
  'First touch',
  'Last non-direct touch',
  'Selected service',
  'Package category',
  'Selected package',
  'Target market',
  'Location',
  'Attribution consent',
  'Attribution timestamp (UTC)',
  'Lead status',
  'Qualified date',
  'Proposal date',
  'Won or lost date',
  'Customer value',
  'Currency',
  'Lost reason',
  'Offline conversion import status',
];
const id = (n) => `12a34212-ade1-45bc-bc26-${String(n).padStart(12, '0')}`;
const enquiry = (n, changes = {}) =>
  Object.values({
    id: id(n),
    reference: `SK-TEST${n}`,
    submitted: `2026-11-0${n}T09:30:00.000Z`,
    name: `Test Person ${n}`,
    email: `person${n}@example.org`,
    phone: '+44 123 456 789',
    service: 'Branding & Design',
    message: 'A dummy enquiry.',
    status: 'SENT',
    ...changes,
  });

/** Synthetic history covering the shapes a real tab can contain. */
const legacyRows = () => [
  [...headings],
  enquiry(1),
  enquiry(2, { status: 'FAILED', phone: '+92 (300) 123-4567', name: 'زینب خان' }),
  enquiry(3, { status: 'SENDING', phone: '+61 2 5550 1234', message: 'Line one\nLine two' }),
  enquiry(4, { message: 'x'.repeat(600), phone: '0044 7700 900123' }),
  enquiry(5, { name: '=Example', message: '=IMPORTXML("x","y") & “café” 🎨 <b>' }),
  enquiry(6, { service: formula('=G2', 'Branding & Design') }),
];
const migratedRows = () => {
  const [top, ...rows] = legacyRows();
  return [[...top, ...crmHeadings], ...rows];
};
const start = (rows, options) => backend(vi.fn, { rows, ...options });
const submission = {
  submissionId: id(9),
  name: 'New Person',
  email: 'new@example.org',
  phone: '+1 415 555 0100',
  service: 'Branding & Design',
  message: 'Hello',
  website: '',
  mode: 'json',
};
const v2 = {
  ...submission,
  tracking: JSON.stringify({ type: 'contact', consent: 'granted', path: '/contact/' }),
};

function expectNoWrites({ values, spreadsheet }) {
  expect(values.update).not.toHaveBeenCalled();
  expect(values.append).not.toHaveBeenCalled();
  expect(spreadsheet.batchUpdate).not.toHaveBeenCalled();
}

describe('CRM migration preflight', () => {
  it.each([
    ['a blank tab', [], 'blank', 0, false],
    ['a legacy tab', legacyRows(), 'legacy', 1, true],
    ['a migrated tab', migratedRows(), 'migrated', 2, true],
    ['a partly migrated tab', [[...headings, ...crmHeadings.slice(0, 5)]], 'partial', null, true],
    ['wrong original headings', [['ID', ...headings.slice(1)]], 'conflict', null, false],
    ['unexpected extension headings', [[...headings, 'Notes']], 'conflict', null, false],
    ['data without any headings', [[], enquiry(1)], 'conflict', null, false],
  ])('reports %s without changing it', (_, rows, state, schemaVersion, ready) => {
    const app = start(rows, { columns: 44, setup: false });
    const before = structuredClone(app.rows);
    expect(app.script.checkCrm_()).toMatchObject({
      state,
      schemaVersion,
      ready,
      migrationNeeded: state !== 'migrated',
      columns: { expected: 44, actual: 44 },
    });
    expect(app.rows).toEqual(before);
    expectNoWrites(app);
  });

  it('lists the changes, unresolved notifications and repeated identifiers', () => {
    const rows = [...legacyRows(), enquiry(1), enquiry(7, { id: '', status: 'Called' })];
    const report = start(rows).script.checkCrm_();
    expect(report).toMatchObject({
      headingsMatch: { original: true, crm: false },
      enquiries: 8,
      notifications: { SENT: 5, FAILED: 1, SENDING: 1, other: 1 },
      blocking: [],
      changes: ['Add 18 columns.', 'Add 35 headings in J1:AR1.'],
    });
    expect(report.warnings).toEqual([
      '1 repeated submission IDs.',
      '1 repeated references.',
      '1 rows have no submission ID.',
      'Some notifications are unresolved. Review column I.',
    ]);
  });

  it('never exposes cell contents or private settings', () => {
    const rows = legacyRows();
    rows[0][9] = 'Call Test Person about private-id';
    rows[1][10] = 'person1@example.org';
    const app = start(rows);
    const report = JSON.stringify([app.script.checkCrm_(), app.logs]);
    expect(report).toContain('J1');
    expect(report).toContain('K1');
    expect(report).not.toMatch(/Test Person|@example|\+44|private-id|SK-TEST|12a34212/);
  });

  it('reports a wrong destination or missing setting instead of failing', () => {
    const app = start(legacyRows());
    app.properties.SHEET_TAB_ID = '1';
    expect(app.script.checkCrm_()).toMatchObject({ state: 'unavailable', ready: false });
    expect(app.script.checkCrm_().blocking[0]).toMatch(/SHEET_TAB_ID/);
    app.properties.BUSINESS_INBOX = '';
    expect(app.script.checkCrm_().blocking).toEqual(['Missing configuration']);
    app.properties.BUSINESS_INBOX = 'owner@example.org';
    app.spreadsheet.get.mockImplementationOnce(() => {
      throw Error('Quota for person1@example.org');
    });
    expect(JSON.stringify(app.script.checkCrm_())).not.toContain('person1');
    expectNoWrites(app);
  });
});

describe('CRM migration rehearsal', () => {
  it.each([9, 26, 44, 60])('preserves history and adds headings to a %i-column grid', (columns) => {
    const app = start(legacyRows(), { columns });
    app.script.migrateCrm_();
    expect(app.rows[0]).toEqual([...headings, ...crmHeadings]);
    expect(app.rows.slice(1)).toEqual(legacyRows().slice(1));
    expect(app.tab.gridProperties.columnCount).toBe(Math.max(columns, 44));
    expect(app.emails).toHaveLength(0);
  });

  it('makes no further changes on a second run', () => {
    const app = start(legacyRows());
    app.script.migrateCrm_();
    const after = structuredClone({ rows: app.rows, tab: app.tab });
    app.spreadsheet.batchUpdate.mockClear();
    expect(app.script.migrateCrm_().state).toBe('migrated');
    expect({ rows: app.rows, tab: app.tab }).toEqual(after);
    expectNoWrites(app);
  });

  it('keeps unrelated data beyond the CRM columns', () => {
    const rows = legacyRows();
    rows[1][50] = 'Unrelated note';
    const app = start(rows, { columns: 60 });
    app.script.migrateCrm_();
    expect(app.rows[1][50]).toBe('Unrelated note');
  });

  const conflicts = {
    'a renamed original heading': (rows) => (rows[0][8] = 'Status'),
    'swapped original headings': (rows) => ([rows[0][3], rows[0][4]] = [rows[0][4], rows[0][3]]),
    'a foreign heading in the extension': (rows) => (rows[0][12] = 'Notes'),
    'data below a blank heading': (rows) => (rows[4][20] = 'Call back'),
    'a formula that displays nothing': (rows) => (rows[2][15] = formula('=""')),
    'a heading formula that displays nothing': (rows) => (rows[0][9] = formula('=IF(TRUE,"")')),
    'merged cells': (_, tab) =>
      (tab.merges = [
        { startRowIndex: 0, endRowIndex: 1, startColumnIndex: 9, endColumnIndex: 11 },
      ]),
  };
  it.each(Object.entries(conflicts))('stops before any change on %s', (_, change) => {
    const app = start(legacyRows());
    change(app.rows, app.tab);
    // Fill array holes left by direct assignment so both snapshots compare equally.
    const before = structuredClone({ rows: app.rows, tab: app.tab });
    expect(app.script.checkCrm_().ready).toBe(false);
    expect(() => app.script.migrateCrm_()).toThrow();
    expect({ rows: app.rows, tab: app.tab }).toEqual(before);
    expectNoWrites(app);
    expect(app.lock.releaseLock).toHaveBeenCalledTimes(2);
  });

  it('requires setup before migrating a blank tab, then migrates it', () => {
    const app = start([], { setup: false });
    expect(() => app.script.migrateCrm_()).toThrow(/setupEnquiries_/);
    expect(app.rows).toEqual([]);
    app.script.setupEnquiries_();
    app.script.migrateCrm_();
    expect(app.rows).toEqual([[...headings, ...crmHeadings]]);
  });

  it('never initialises a tab holding only a formula that displays nothing', () => {
    const app = start([['', formula('=""')]], { setup: false });
    expect(() => app.script.setupEnquiries_()).toThrow(/headers/);
    expect(app.rows).toEqual([['', formula('=""')]]);
    expectNoWrites(app);
  });

  it('completes missing headings only when nothing sits below them', () => {
    const rows = migratedRows();
    for (const index of [18, 30, 43]) rows[0][index] = '';
    const app = start(rows, { columns: 44 });
    expect(app.script.checkCrm_()).toMatchObject({
      state: 'partial',
      changes: ['Add 3 headings in J1:AR1.'],
    });
    app.script.migrateCrm_();
    expect(app.rows).toEqual(migratedRows());
    app.rows[0][18] = '';
    app.rows[1][18] = 'a keyword';
    expect(() => app.script.migrateCrm_()).toThrow(/S1/);
    expect(app.rows[0][18]).toBe('');
  });

  it('leaves the tab unchanged when the update is rejected, then succeeds on a rerun', () => {
    const app = start(legacyRows());
    app.spreadsheet.batchUpdate.mockImplementationOnce(() => {
      throw Error('Service unavailable');
    });
    expect(() => app.script.migrateCrm_()).toThrow();
    expect(app.rows).toEqual(legacyRows());
    expect(app.tab.gridProperties.columnCount).toBe(26);
    expect(app.script.migrateCrm_().state).toBe('migrated');
  });

  it('recognises an update that was applied before its response was lost', () => {
    const app = start(legacyRows());
    const update = app.spreadsheet.batchUpdate.getMockImplementation();
    app.spreadsheet.batchUpdate.mockImplementationOnce((...input) => {
      update(...input);
      throw Error('Response lost');
    });
    expect(() => app.script.migrateCrm_()).toThrow('Response lost');
    expect(app.script.checkCrm_().state).toBe('migrated');
    app.spreadsheet.batchUpdate.mockClear();
    app.script.migrateCrm_();
    expectNoWrites(app);
    expect(app.rows).toEqual(migratedRows());
  });

  it('reports a simultaneous edit to the original columns without undoing it', () => {
    const app = start(legacyRows());
    const update = app.spreadsheet.batchUpdate.getMockImplementation();
    app.spreadsheet.batchUpdate.mockImplementationOnce((...input) => {
      update(...input);
      app.rows[1][5] = 'Edited by hand';
    });
    expect(() => app.script.migrateCrm_()).toThrow(/A:I changed/);
    expect(app.rows[1][5]).toBe('Edited by hand');
  });

  it('refuses the wrong tab, spreadsheet or a busy script', () => {
    const app = start(legacyRows());
    app.lock.waitLock.mockImplementationOnce(() => {
      throw Error('Lock timeout');
    });
    expect(() => app.script.migrateCrm_()).toThrow(/Lock/);
    app.properties.SHEET_TAB_ID = '1';
    expect(() => app.script.migrateCrm_()).toThrow(/SHEET_TAB_ID/);
    app.properties.SHEET_ID = '';
    expect(() => app.script.migrateCrm_()).toThrow(/configuration/);
    expect(app.rows).toEqual(legacyRows());
    expectNoWrites(app);
  });

  it('saves nothing for an enquiry that meets a migration, then accepts its retry', () => {
    const app = start(legacyRows());
    const update = app.spreadsheet.batchUpdate.getMockImplementation();
    let during;
    app.spreadsheet.batchUpdate.mockImplementationOnce((...input) => {
      during = app.submit(v2);
      update(...input);
    });
    app.script.migrateCrm_();
    expect(during).toEqual({ saved: false, reason: 'uncertain' });
    expect(app.rows).toHaveLength(7);
    expect(app.submit(v2).saved).toBe(true);
    expect(app.rows.at(-1)).toHaveLength(44);
  });
});

describe('CRM compatibility', () => {
  it('accepts old and new website payloads before and after migration', () => {
    const app = start(legacyRows());
    expect(app.submit(submission).saved).toBe(true);
    expect(app.rows.at(-1)).toHaveLength(9);
    expect(app.logs).toEqual([]);
    const early = { ...v2, submissionId: id(10) };
    const receipt = app.submit(early);
    expect(receipt.saved).toBe(true);
    expect(app.rows.at(-1)).toHaveLength(9);
    expect(app.logs).toEqual([['warn', expect.stringContaining('attribution was not saved')]]);

    app.script.migrateCrm_();
    // A retry returns the original receipt and never backfills or overwrites the row.
    expect(app.submit(early)).toEqual(receipt);
    expect(app.rows.at(-1)).toHaveLength(9);
    app.submit({ ...submission, submissionId: id(11), email: 'legacy@example.org' });
    expect(app.rows.at(-1)[9]).toBe('Legacy');
    expect(app.rows.at(-1)[34]).toBe('unknown');
    app.submit({ ...v2, submissionId: id(12), email: 'v2@example.org' });
    expect(app.rows.at(-1)[9]).toBe('contact');
    expect(app.rows.at(-1)[34]).toBe('granted');
  });

  it('falls back to the original columns if a CRM heading is changed later', () => {
    const app = start(migratedRows(), { columns: 44 });
    app.rows[0][36] = 'Stage';
    expect(app.submit(v2).saved).toBe(true);
    expect(app.rows.at(-1)).toHaveLength(9);
    expect(app.script.checkCrm_().blocking).toEqual(['CRM headings already in use in AK1.']);
  });

  it('keeps sales work and attribution when a visitor retries', () => {
    const app = start(migratedRows(), { columns: 44 });
    const receipt = app.submit(v2);
    const row = app.rows.at(-1);
    row[36] = 'Won';
    row[40] = 1200;
    const before = structuredClone(row);
    const denied = JSON.stringify({ type: 'contact', consent: 'denied' });
    expect(app.submit({ ...v2, tracking: denied })).toEqual(receipt);
    expect(app.rows.at(-1)).toEqual(before);
  });
});

describe('sales pipeline setup', () => {
  const requests = (app) => app.spreadsheet.batchUpdate.mock.calls.at(-1)[0].requests;

  it('requires a migrated tab', () => {
    const app = start(legacyRows());
    expect(() => app.script.setupSalesPipeline_()).toThrow(/Migrate/);
    expectNoWrites(app);
  });

  it('formats the sales columns without changing any cell value', () => {
    const app = start(migratedRows(), { columns: 44 });
    app.script.setupSalesPipeline_();
    expect(app.rows).toEqual(migratedRows());
    const rules = requests(app)
      .filter((request) => request.setDataValidation)
      .map(({ setDataValidation: { range, rule } }) => [
        range.startColumnIndex,
        range.endColumnIndex,
        rule.condition.type,
        rule.condition.values?.map((value) => value.userEnteredValue),
      ]);
    expect(rules.slice(0, 4)).toEqual([
      [
        36,
        37,
        'ONE_OF_LIST',
        ['New', 'Contacted', 'Qualified', 'Proposal sent', 'Won', 'Lost', 'Spam'],
      ],
      [37, 40, 'DATE_IS_VALID', undefined],
      [40, 41, 'NUMBER_GREATER_THAN_EQ', ['0']],
      [41, 42, 'ONE_OF_LIST', ['USD', 'GBP', 'CAD', 'AUD', 'PKR']],
    ]);
    expect(rules).toHaveLength(5);
    for (const request of requests(app)) {
      const { range, fields } = Object.values(request)[0];
      if (range) expect(range.startRowIndex).toBe(1);
      if (fields) expect(fields).not.toContain('userEnteredValue');
    }
  });

  it('protects everything the website writes and leaves the sales columns open to editors', () => {
    const app = start(migratedRows(), { columns: 44 });
    app.script.setupSalesPipeline_();
    expect(
      app.tab.protectedRanges.map(({ range, warningOnly }) => [
        range.startRowIndex,
        range.startColumnIndex,
        range.endColumnIndex,
        warningOnly,
      ]),
    ).toEqual([
      [0, 0, 44, false],
      [1, 0, 36, false],
      [1, 43, 44, false],
    ]);
  });

  it('does not duplicate protections or views on a second run', () => {
    const app = start(migratedRows(), { columns: 44 });
    app.script.setupSalesPipeline_();
    app.script.setupSalesPipeline_();
    expect(app.tab.protectedRanges).toHaveLength(3);
    expect(app.tab.filterViews.map(({ title }) => title)).toEqual([
      'SK CRM new leads',
      'SK CRM open pipeline',
      'SK CRM won customers',
      'SK CRM notifications to check',
    ]);
    expect(app.submit(v2).saved).toBe(true);
  });
});
