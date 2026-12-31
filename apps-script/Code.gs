// Install alongside Crm.gs, Config.gs and Confirmation.html. The only public endpoint is doPost.
const TAB_TITLE = 'Sk Visual Studio Enquiries';
const TABLE = "'" + TAB_TITLE + "'";
const HEADERS = [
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
const FIELDS = ['submissionId', 'name', 'email', 'phone', 'service', 'message', 'website', 'mode'];

// Marks a fixed message as safe to log. Google service errors can repeat submitted values,
// so their text never reaches the execution log.
function ownerError_(message) {
  const error = new Error(message);
  error.ownerMessage = message;
  return error;
}

function settings_() {
  const properties = PropertiesService.getScriptProperties();
  const id = properties.getProperty('SHEET_ID');
  const inbox = properties.getProperty('BUSINESS_INBOX');
  if (!id || !inbox || !validEmail_(inbox)) throw ownerError_('Missing configuration');
  return { id, inbox };
}

function validEmail_(email) {
  return (
    email.length <= 254 &&
    /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email)
  );
}

function validate_(event) {
  const params = event && event.parameters;
  if (!params || Object.keys(params).some((key) => !FIELDS.includes(key) && key !== 'tracking'))
    return null;
  const extended = Object.prototype.hasOwnProperty.call(params, 'tracking');
  const data = {};
  for (const field of FIELDS) {
    const values = params[field];
    if (!Array.isArray(values) || values.length !== 1 || typeof values[0] !== 'string') return null;
    data[field] = values[0].replace(/\r\n?/g, '\n').trim();
  }
  if (extended) {
    const values = params.tracking;
    if (!Array.isArray(values) || values.length !== 1 || typeof values[0] !== 'string') return null;
    data.tracking = validateTracking_(values[0]);
    if (!data.tracking) return null;
  }
  // Copied numbers often carry non-breaking spaces or invisible direction marks.
  data.phone = data.phone
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (data.website || !['json', 'html'].includes(data.mode)) return null;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      data.submissionId,
    )
  )
    return null;
  if (!data.name || data.name.length > 120 || /[\r\n]/.test(data.name)) return null;
  if (!validEmail_(data.email) || !SERVICES.includes(data.service)) return null;
  const digits = data.phone.replace(/\D/g, '');
  if (
    data.phone.length > 40 ||
    !/^\+?[\d ().-]+$/.test(data.phone) ||
    digits.length < 7 ||
    digits.length > 15
  )
    return null;
  if (!data.message || data.message.length > 600) return null;
  return data;
}

function locked_(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return work();
  } finally {
    lock.releaseLock();
  }
}

// One request reads the enquiries and the full heading row, so a service failure stops the
// save instead of silently dropping the CRM fields.
function records_(id) {
  const [rows, headings] = Sheets.Spreadsheets.Values.batchGet(id, {
    ranges: [TABLE + '!A:I', TABLE + '!1:1'],
    valueRenderOption: 'UNFORMATTED_VALUE',
  }).valueRanges.map((range) => range.values || []);
  if (!rows.length || HEADERS.some((heading, i) => rows[0][i] !== heading))
    throw ownerError_('Check enquiry tab headers');
  return { rows, extended: crmReady_(headings[0]) };
}

// Returns the current row number, or 0. People can sort or insert rows while the script runs.
function findRow_(id, submissionId) {
  const rows = Sheets.Spreadsheets.Values.get(id, TABLE + '!A:A').values || [];
  return rows.findIndex((row) => row[0] === submissionId) + 1;
}

function enquiryTab_(id, details = '') {
  const tabId = PropertiesService.getScriptProperties().getProperty('SHEET_TAB_ID');
  const workbook = Sheets.Spreadsheets.get(id, {
    fields: 'sheets(properties(sheetId,title,gridProperties(columnCount))' + details + ')',
  });
  const tab = workbook.sheets.find(
    ({ properties }) => properties.title === TAB_TITLE && String(properties.sheetId) === tabId,
  );
  if (!tab) throw ownerError_('Check SHEET_ID and SHEET_TAB_ID for the enquiry tab');
  return tab;
}

// Run from the editor before deploying. Only an entirely empty tab receives headings.
function setupEnquiries_() {
  const { id } = settings_();
  locked_(() => {
    enquiryTab_(id);
    // FORMULA also reveals formulas that display an empty string.
    const existing =
      Sheets.Spreadsheets.Values.get(id, TABLE, { valueRenderOption: 'FORMULA' }).values || [];
    if (!existing.length) {
      Sheets.Spreadsheets.Values.update({ values: [HEADERS] }, id, TABLE + '!A1:I1', {
        valueInputOption: 'RAW',
      });
    }
    records_(id);
    MailApp.getRemainingDailyQuota();
  });
}

function notify_(config, row) {
  const [id, reference, submitted, name, email, phone, service, message] = row;
  let status = 'SENT';
  try {
    MailApp.sendEmail({
      to: config.inbox,
      replyTo: email,
      subject: 'SK Visual Studio enquiry ' + reference,
      body: [
        'Reference: ' + reference,
        'Submitted (UTC): ' + submitted,
        'Name: ' + name,
        'Email: ' + email,
        'Phone: ' + phone,
        'Service: ' + service,
        '',
        message,
      ].join('\n'),
    });
  } catch (error) {
    status = 'FAILED';
  }
  // Find the row again because it may have moved while the message was sending.
  const rowNumber = findRow_(config.id, id);
  if (!rowNumber) throw ownerError_('Enquiry row not found after notification');
  setStatus_(config.id, rowNumber, status);
}

function setStatus_(id, rowNumber, status) {
  Sheets.Spreadsheets.Values.update({ values: [[status]] }, id, TABLE + '!I' + rowNumber, {
    valueInputOption: 'RAW',
  });
}

// Returns once the row is known to be saved. Nothing has been emailed at this point.
function append_(id, row, end) {
  try {
    const { updates } = Sheets.Spreadsheets.Values.append(
      { values: [row] },
      id,
      TABLE + '!A:' + end,
      { valueInputOption: 'RAW', insertDataOption: 'INSERT_ROWS' },
    );
    const range = updates?.updatedRange?.match(new RegExp('!A([0-9]+):' + end + '([0-9]+)$'));
    if (updates?.updatedRows === 1 && range && range[1] === range[2]) return;
  } catch (error) {
    // The row can be saved even when the response is lost.
  }
  if (!findRow_(id, row[0])) throw ownerError_('Unconfirmed append');
}

// Rows added by hand can hold blanks or spreadsheet dates, which parse as far-future years.
// The lower bound keeps them out of the limit and allows for small clock differences.
function isRecent_(submitted, now) {
  const age = now - Date.parse(submitted);
  return age > -300000 && age < 600000;
}

function save_(data) {
  const config = settings_();
  const { rows, extended } = records_(config.id);
  const fields = [data.name, data.email, data.phone, data.service, data.message];
  const existing = rows.find((row) => row[0] === data.submissionId);
  if (existing) {
    if (fields.some((value, i) => existing[i + 3] !== value))
      return { saved: false, reason: 'conflict' };
    return { saved: true, submissionId: data.submissionId, reference: existing[1] };
  }

  // Rate limits are checked under the same lock, after the idempotency check.
  const now = Date.now();
  const recent = rows.slice(1).filter((row) => isRecent_(row[2], now));
  if (
    recent.length >= 30 ||
    recent.filter((row) => String(row[4]).toLowerCase() === data.email.toLowerCase()).length >= 3
  )
    return { saved: false, reason: 'limited' };

  const reference = 'SK-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase();
  if (rows.some((row) => row[1] === reference)) throw ownerError_('Reference collision');
  const row = [data.submissionId, reference, new Date(now).toISOString(), ...fields, 'SENDING'];
  if (extended) row.push(...crmFields_(data));
  else if (data.tracking)
    console.warn('CRM headings are not ready, so attribution was not saved. Run checkCrm_.');
  // A confirmed row is the receipt boundary. Never repeat an ambiguous send.
  append_(config.id, row, extended ? CRM_END : 'I');
  try {
    notify_(config, row);
  } catch (error) {
    // SENDING requires an inbox check before an owner marks the row FAILED for retry.
    console.warn('A saved enquiry has an unconfirmed notification. Check rows marked SENDING.');
  }
  return { saved: true, submissionId: data.submissionId, reference };
}

function doPost(event) {
  const data = validate_(event);
  let result = { saved: false, reason: 'invalid' };
  if (data) {
    try {
      result = locked_(() => save_(data));
    } catch (error) {
      console.error(
        'Enquiry not confirmed. ' + (error?.ownerMessage || 'Google service error or busy lock'),
      );
      result = { saved: false, reason: 'uncertain' };
    }
  }
  if (
    (event && event.parameter && event.parameter.mode === 'html') ||
    (data && data.mode === 'html')
  ) {
    const page = HtmlService.createTemplateFromFile('Confirmation');
    page.result = result;
    page.whatsapp = WHATSAPP_URL;
    return page
      .evaluate()
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setTitle('Enquiry | SK Visual Studio');
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

// Run manually as the owner. No public endpoint or spreadsheet edit trigger.
// Each notification takes its own lock so new enquiries can still be saved during a long run.
function retryFailedNotifications_() {
  const config = settings_();
  const failed = locked_(() => records_(config.id))
    .rows.filter((row) => row[0] && row[8] === 'FAILED')
    .map((row) => row[0]);
  let attempted = 0;
  for (const submissionId of failed) {
    if (MailApp.getRemainingDailyQuota() < 1) break;
    locked_(() => {
      const { rows } = records_(config.id);
      const index = rows.findIndex((row) => row[0] === submissionId && row[8] === 'FAILED');
      if (index < 1) return;
      setStatus_(config.id, index + 1, 'SENDING');
      notify_(config, rows[index]);
      attempted++;
    });
  }
  console.log('Retried ' + attempted + ' of ' + failed.length + ' failed notifications.');
}
