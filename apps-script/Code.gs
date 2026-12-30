// Install alongside Config.gs and Confirmation.html. The only public endpoint is doPost.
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

function settings_() {
  const properties = PropertiesService.getScriptProperties();
  const id = properties.getProperty('SHEET_ID');
  const inbox = properties.getProperty('BUSINESS_INBOX');
  if (!id || !inbox || !validEmail_(inbox)) throw new Error('Missing configuration');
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
  if (!params || Object.keys(params).some(key=>!FIELDS.includes(key) && key!=='tracking')) return null;
  const extended = Object.prototype.hasOwnProperty.call(params,'tracking');
  const data = {};
  for (const field of FIELDS) {
    const values = params[field];
    if (!Array.isArray(values) || values.length !== 1 || typeof values[0] !== 'string') return null;
    data[field] = values[0].replace(/\r\n?/g, '\n').trim();
  }
  if (extended) {
    const values = params.tracking;
    if (!Array.isArray(values) || values.length!==1 || typeof values[0]!=='string') return null;
    data.tracking = validateTracking_(values[0]);
    if (!data.tracking) return null;
  }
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

function rows_(id) {
  const rows =
    Sheets.Spreadsheets.Values.get(id, TABLE + '!A:I', { valueRenderOption: 'UNFORMATTED_VALUE' })
      .values || [];
  if (!rows.length || HEADERS.some((heading, i) => rows[0][i] !== heading))
    throw new Error('Check enquiry tab headers');
  return rows;
}

// Run from the editor before deploying. Verify the destination before initialising headers.
function setupEnquiries_() {
  const { id } = settings_();
  const tabId = PropertiesService.getScriptProperties().getProperty('SHEET_TAB_ID');
  const workbook = Sheets.Spreadsheets.get(id, { fields: 'sheets(properties(sheetId,title))' });
  if (!workbook.sheets.some(({ properties }) =>
    properties.title === TAB_TITLE && String(properties.sheetId) === tabId
  )) throw new Error('Check SHEET_ID and SHEET_TAB_ID for the enquiry tab');
  locked_(() => {
    const existing = Sheets.Spreadsheets.Values.get(id, TABLE).values || [];
    if (!existing.length) {
      Sheets.Spreadsheets.Values.update({ values: [HEADERS] }, id, TABLE + '!A1:I1', {
        valueInputOption: 'RAW',
      });
    }
    rows_(id);
    MailApp.getRemainingDailyQuota();
  });
}

function notify_(config, row, rowNumber) {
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
  setStatus_(config.id, rowNumber, status);
}

function setStatus_(id, rowNumber, status) {
  Sheets.Spreadsheets.Values.update({ values: [[status]] }, id, TABLE + '!I' + rowNumber, {
    valueInputOption: 'RAW',
  });
}

function save_(data) {
  const config = settings_();
  const rows = rows_(config.id);
  const fields = [data.name, data.email, data.phone, data.service, data.message];
  const existing = rows.find((row) => row[0] === data.submissionId);
  if (existing) {
    if (fields.some((value, i) => existing[i + 3] !== value))
      return { saved: false, reason: 'conflict' };
    return { saved: true, submissionId: data.submissionId, reference: existing[1] };
  }

  // Rate limits are checked under the same lock, after the idempotency check.
  const now = Date.now();
  const recent = rows.slice(1).filter((row) => now - Date.parse(row[2]) < 600000);
  if (
    recent.length >= 30 ||
    recent.filter((row) => row[4].toLowerCase() === data.email.toLowerCase()).length >= 3
  )
    return { saved: false, reason: 'limited' };

  const reference = 'SK-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase();
  if (rows.some((row) => row[1] === reference)) throw new Error('Reference collision');
  const row = [data.submissionId, reference, new Date(now).toISOString(), ...fields, 'SENDING'];
  const extended = crmReady_(config.id);
  const end = extended ? CRM_END : 'I';
  if (extended) row.push(...crmFields_(data));
  const inserted = Sheets.Spreadsheets.Values.append({ values: [row] }, config.id, TABLE + '!A:'+end, {
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
  });
  const range = inserted.updates?.updatedRange?.match(new RegExp('!A([0-9]+):'+end+'([0-9]+)$'));
  if (inserted.updates?.updatedRows !== 1 || !range || range[1] !== range[2]) throw new Error('Unconfirmed append');
  const rowNumber = Number(range[1]);
  // A confirmed append is the receipt boundary. Never repeat an ambiguous send.
  try {
    notify_(config, row, rowNumber);
  } catch (error) {
    // SENDING requires an inbox check before an owner marks the row FAILED for retry.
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
function retryFailedNotifications_() {
  const config = settings_();
  locked_(() => {
    const rows = rows_(config.id);
    rows.forEach((row, index) => {
      if (row[8] !== 'FAILED') return;
      setStatus_(config.id, index + 1, 'SENDING');
      notify_(config, row, index + 1);
    });
  });
}
