import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { scriptConfig } from '../../scripts/prepare-enquiries.mjs';

export function backend(mock = (fn = () => {}) => fn) {
  const rows = [];
  const emails = [];
  const sendEmail = mock((email) => emails.push(email));
  const properties = {
    SHEET_ID: 'private-id',
    SHEET_TAB_ID: '1816475818',
    BUSINESS_INBOX: 'owner@example.org',
  };
  const tab = {
    title: 'Sk Visual Studio Enquiries',
    sheetId: 1816475818,
    gridProperties: { columnCount: 26 },
  };
  const checkRange = (id, range) => {
    assert.equal(id, properties.SHEET_ID);
    assert.equal(range.split('!')[0], "'Sk Visual Studio Enquiries'");
  };
  const values = {
    get: (id, range) => {
      checkRange(id, range);
      if (range.endsWith('!J:AR')) return { values: rows.map((row) => row.slice(9)) };
      if (range.endsWith('!J1:AR1')) return { values: [rows[0]?.slice(9)] };
      return { values: rows.map((row) => row.slice(0, 9)) };
    },
    append: mock((body, id, range, options) => {
      checkRange(id, range);
      assert.equal(options.valueInputOption, 'RAW');
      rows.push(...body.values);
      return {
        updates: {
          updatedRows: 1,
          updatedRange:
            "'Sk Visual Studio Enquiries'!A" +
            rows.length +
            ':' +
            range.split(':')[1] +
            rows.length,
        },
      };
    }),
    update: mock((body, id, range) => {
      checkRange(id, range);
      if (range.endsWith('A1:I1')) rows.push([...body.values[0]]);
      else if (range.endsWith('!J1:AR1')) rows[0].push(...body.values[0]);
      else rows[Number(range.match(/I(\d+)/)[1]) - 1][8] = body.values[0][0];
    }),
  };
  const lock = { waitLock: mock(), releaseLock: mock() };
  const script = {
    Sheets: {
      Spreadsheets: {
        Values: values,
        batchUpdate: ({ requests }) => {
          tab.gridProperties.columnCount += requests[0].appendDimension.length;
        },
        get: () => ({ sheets: [{ properties: tab }] }),
      },
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => properties[key] }) },
    LockService: { getScriptLock: () => lock },
    MailApp: { sendEmail, getRemainingDailyQuota: () => 100 },
    Utilities: { getUuid: () => '12345678-90a' + rows.length + '-4abc-8abc-123456789012' },
    ContentService: {
      createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }),
      MimeType: { JSON: 'json' },
    },
    HtmlService: {
      createTemplateFromFile: () => ({
        evaluate() {
          return this;
        },
        addMetaTag() {
          return this;
        },
        setTitle() {
          return this;
        },
      }),
    },
  };
  runInNewContext(
    scriptConfig() +
      '\n' +
      readFileSync('apps-script/Code.gs', 'utf8') +
      '\n' +
      readFileSync('apps-script/Crm.gs', 'utf8'),
    script,
  );
  script.setupEnquiries_();
  values.update.mockClear?.();
  const submit = (data) =>
    script.doPost({
      parameters: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, [value]])),
    });
  return { submit, script, rows, sendEmail, values, lock, emails, tab };
}
