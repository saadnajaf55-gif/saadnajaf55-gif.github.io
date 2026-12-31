import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { scriptConfig } from '../../scripts/prepare-enquiries.mjs';
import { createSpreadsheet } from './spreadsheet.js';

const files = ['Code', 'Crm', 'Migration', 'Sales'];
const source = [
  scriptConfig(),
  ...files.map((name) => readFileSync(`apps-script/${name}.gs`, 'utf8')),
].join('\n');

/**
 * Run the real scripts against simulated Google services. Pass `rows` to start from an existing
 * tab. A blank tab is initialised unless `setup` is false.
 */
export function backend(mock = (fn = () => {}) => fn, { rows = [], columns = 26, setup } = {}) {
  const emails = [];
  const logs = [];
  const sendEmail = mock((email) => {
    emails.push(email);
  });
  const quota = mock(() => 100);
  const properties = {
    SHEET_ID: 'private-id',
    SHEET_TAB_ID: '1234567890',
    BUSINESS_INBOX: 'owner@example.org',
  };
  const tab = {
    title: 'Sk Visual Studio Enquiries',
    sheetId: 1234567890,
    gridProperties: { columnCount: columns },
  };
  const spreadsheet = createSpreadsheet({ id: () => properties.SHEET_ID, tab, rows, mock });
  const values = spreadsheet.Values;
  let held = false;
  const lock = {
    waitLock: mock(() => {
      if (held) throw Error('Lock timeout');
      held = true;
    }),
    releaseLock: mock(() => {
      held = false;
    }),
  };
  const log = (level) => (text) => logs.push([level, text]);
  const page = () => ({
    evaluate() {
      return this;
    },
    addMetaTag() {
      return this;
    },
    setTitle() {
      return this;
    },
  });
  let references = 0;
  const script = {
    console: { log: log('log'), warn: log('warn'), error: log('error') },
    Sheets: { Spreadsheets: spreadsheet },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => properties[key] }) },
    LockService: { getScriptLock: () => lock },
    MailApp: { sendEmail, getRemainingDailyQuota: quota },
    Utilities: {
      getUuid: () => (++references).toString(16).padStart(8, '0') + '-90a0-4abc-8abc-123456789012',
    },
    ContentService: {
      createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }),
      MimeType: { JSON: 'json' },
    },
    HtmlService: { createTemplateFromFile: page },
  };
  runInNewContext(source, script);
  if (setup ?? !rows.length) script.setupEnquiries_();
  for (const fn of [values.update, values.append, spreadsheet.batchUpdate, lock.releaseLock])
    fn.mockClear?.();
  const submit = (data) =>
    script.doPost({
      parameters: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, [value]])),
    });
  return {
    submit,
    script,
    rows,
    sendEmail,
    quota,
    values,
    spreadsheet,
    lock,
    emails,
    tab,
    properties,
    logs,
  };
}
