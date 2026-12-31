// Owner tools for checking and extending the enquiry tab. Install with Code.gs and Crm.gs.
// The web app never calls these functions.

function columnName_(index) {
  const letter = String.fromCharCode(65 + (index % 26));
  return index < 26 ? letter : columnName_(Math.floor(index / 26) - 1) + letter;
}

function hasContent_(value) {
  return value !== '' && value != null;
}

// Compares the tab with the schema. Reports positions and counts, never cell contents.
// The grid holds formulas as text, so a formula that displays nothing still counts as content.
function assessCrm_({ columnCount, merges = [], grid }) {
  const expected = [...HEADERS, ...CRM_HEADERS];
  const heading = (index) => grid[0]?.[index];
  const cells = (indexes) => indexes.map((index) => columnName_(index) + '1').join(', ');
  const columns = expected.map((_, index) => index);
  const original = columns.slice(0, HEADERS.length);
  const extension = columns.slice(HEADERS.length);
  const missing = extension.filter((index) => !hasContent_(heading(index)));
  const unexpected = extension.filter(
    (index) => hasContent_(heading(index)) && heading(index) !== expected[index],
  );
  const mismatched = original.filter((index) => heading(index) !== expected[index]);
  const stray = missing.filter((index) => grid.slice(1).some((row) => hasContent_(row[index])));
  const merged = merges.some(({ startColumnIndex = 0 }) => startColumnIndex < expected.length);
  const enquiries = grid
    .slice(1)
    .filter((row) => original.some((index) => hasContent_(row[index])));
  const migrated = !mismatched.length && !unexpected.length && !missing.length;
  const blank = !grid.some((row) => row.some(hasContent_));

  const blocking = [];
  const warnings = [];
  const changes = [];
  if (blank) {
    blocking.push('The tab is empty. Run setupEnquiries_ first.');
  } else {
    if (mismatched.length)
      blocking.push('Original headings do not match in ' + cells(mismatched) + '.');
    if (unexpected.length)
      blocking.push('CRM headings already in use in ' + cells(unexpected) + '.');
    if (stray.length)
      blocking.push('CRM columns already in use below blank headings in ' + cells(stray) + '.');
    if (merged)
      (migrated ? warnings : blocking).push('Unmerge the merged cells in A:' + CRM_END + '.');
  }
  if (!blocking.length && !migrated) {
    if (columnCount < expected.length)
      changes.push('Add ' + (expected.length - columnCount) + ' columns.');
    changes.push('Add ' + missing.length + ' headings in J1:' + CRM_END + '1.');
  }

  const repeated = (index) => {
    const values = enquiries.map((row) => row[index]).filter(hasContent_);
    return values.length - new Set(values).size;
  };
  if (repeated(0)) warnings.push(repeated(0) + ' repeated submission IDs.');
  if (repeated(1)) warnings.push(repeated(1) + ' repeated references.');
  const unidentified = enquiries.filter((row) => !hasContent_(row[0])).length;
  if (unidentified) warnings.push(unidentified + ' rows have no submission ID.');
  const notifications = { SENT: 0, FAILED: 0, SENDING: 0, other: 0 };
  for (const row of enquiries)
    notifications[['SENT', 'FAILED', 'SENDING'].includes(row[8]) ? row[8] : 'other']++;
  if (notifications.FAILED || notifications.SENDING)
    warnings.push('Some notifications are unresolved. Review column I.');

  let state = 'conflict';
  if (blank) state = 'blank';
  else if (migrated) state = 'migrated';
  else if (!blocking.length) state = missing.length < extension.length ? 'partial' : 'legacy';
  return {
    state,
    schemaVersion: { blank: 0, legacy: 1, migrated: 2 }[state] ?? null,
    headingsMatch: { original: !mismatched.length, crm: !unexpected.length && !missing.length },
    columns: { expected: expected.length, actual: columnCount },
    migrationNeeded: !migrated,
    ready: !blocking.length,
    blocking,
    changes,
    warnings,
    enquiries: enquiries.length,
    notifications,
  };
}

function inspectCrm_(id) {
  const { properties, merges } = enquiryTab_(id, ',merges');
  const grid =
    Sheets.Spreadsheets.Values.get(id, TABLE, { valueRenderOption: 'FORMULA' }).values || [];
  const { columnCount } = properties.gridProperties;
  return { properties, grid, report: assessCrm_({ columnCount, merges, grid }) };
}

// Read-only preflight. Run before and after a migration, and whenever attribution looks wrong.
function checkCrm_() {
  let report;
  try {
    const { id } = settings_();
    report = locked_(() => inspectCrm_(id)).report;
  } catch (error) {
    report = {
      state: 'unavailable',
      ready: false,
      blocking: [error?.ownerMessage || 'Google service error. Try again.'],
    };
  }
  console.log(JSON.stringify(report, null, 2));
  return report;
}

// Adds the CRM headings once. Every check passes before anything is written, and the columns
// and headings are applied together, so a failure leaves the tab as it was.
function migrateCrm_() {
  const { id } = settings_();
  const report = locked_(() => {
    const before = inspectCrm_(id);
    if (before.report.state === 'migrated') return before.report;
    if (!before.report.ready) throw ownerError_(before.report.blocking.join(' '));
    const { sheetId, gridProperties } = before.properties;
    const width = HEADERS.length + CRM_HEADERS.length;
    const requests = [];
    if (gridProperties.columnCount < width)
      requests.push({
        appendDimension: {
          sheetId,
          dimension: 'COLUMNS',
          length: width - gridProperties.columnCount,
        },
      });
    requests.push({
      updateCells: {
        start: { sheetId, rowIndex: 0, columnIndex: HEADERS.length },
        rows: [
          { values: CRM_HEADERS.map((name) => ({ userEnteredValue: { stringValue: name } })) },
        ],
        fields: 'userEnteredValue',
      },
    });
    Sheets.Spreadsheets.batchUpdate({ requests }, id);

    const after = inspectCrm_(id);
    if (after.report.state !== 'migrated')
      throw ownerError_('Migration not confirmed. Run checkCrm_ before trying again.');
    const originals = ({ grid }) =>
      JSON.stringify(grid.map((row) => HEADERS.map((_, index) => row[index] ?? '')));
    if (originals(before) !== originals(after))
      throw ownerError_('Columns A:I changed during migration. Compare them with the backup.');
    return after.report;
  });
  console.log(JSON.stringify(report, null, 2));
  return report;
}
