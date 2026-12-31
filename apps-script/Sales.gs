// Optional owner tool for working the sales columns. Install with Migration.gs.
// It changes validation, formats, protection and views. It never writes cell values.
const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal sent', 'Won', 'Lost', 'Spam'];
const CURRENCIES = ['USD', 'GBP', 'CAD', 'AUD', 'PKR'];
// Suggested reasons. Other text is accepted with a warning.
const LOST_REASONS = [
  'Price',
  'Timing',
  'Chose another provider',
  'No response',
  'Service not offered',
  'Other',
];

function salesRequests_(sheetId, { protectedRanges = [], filterViews = [] }) {
  const headings = [...HEADERS, ...CRM_HEADERS];
  const column = (name) => headings.indexOf(name);
  // Omitting endRowIndex covers existing and future rows.
  const below = (first, last = first) => ({
    sheetId,
    startRowIndex: 1,
    startColumnIndex: column(first),
    endColumnIndex: column(last) + 1,
  });
  const validate = (range, type, values, strict) => ({
    setDataValidation: {
      range,
      rule: {
        condition: {
          type,
          ...(values && { values: values.map((value) => ({ userEnteredValue: String(value) })) }),
        },
        strict,
        showCustomUi: true,
      },
    },
  });
  const format = (range, type, pattern) => ({
    repeatCell: {
      range,
      cell: { userEnteredFormat: { numberFormat: { type, pattern } } },
      fields: 'userEnteredFormat.numberFormat',
    },
  });
  const clip = (range) => ({
    repeatCell: {
      range,
      cell: { userEnteredFormat: { wrapStrategy: 'CLIP' } },
      fields: 'userEnteredFormat.wrapStrategy',
    },
  });
  const dates = below('Qualified date', 'Won or lost date');
  const value = below('Customer value');
  const hide = (name, hiddenValues) => [
    { columnIndex: column(name), filterCriteria: { hiddenValues } },
  ];
  const except = (...statuses) => LEAD_STATUSES.filter((status) => !statuses.includes(status));
  const protections = [
    [
      'SK CRM headings',
      {
        sheetId,
        startRowIndex: 0,
        endRowIndex: 1,
        startColumnIndex: 0,
        endColumnIndex: headings.length,
      },
    ],
    ['SK CRM website fields', below(HEADERS[0], 'Attribution timestamp (UTC)')],
    ['SK CRM conversion import', below('Offline conversion import status')],
  ];
  const views = [
    ['SK CRM new leads', hide('Lead status', except('New'))],
    ['SK CRM open pipeline', hide('Lead status', ['Won', 'Lost', 'Spam'])],
    ['SK CRM won customers', hide('Lead status', ['', ...except('Won')])],
    ['SK CRM notifications to check', hide('Notification', ['SENT'])],
  ];
  return [
    {
      updateSheetProperties: {
        properties: { sheetId, gridProperties: { frozenRowCount: 1 } },
        fields: 'gridProperties.frozenRowCount',
      },
    },
    validate(below('Lead status'), 'ONE_OF_LIST', LEAD_STATUSES, true),
    validate(dates, 'DATE_IS_VALID', undefined, true),
    validate(value, 'NUMBER_GREATER_THAN_EQ', [0], true),
    validate(below('Currency'), 'ONE_OF_LIST', CURRENCIES, true),
    validate(below('Lost reason'), 'ONE_OF_LIST', LOST_REASONS, false),
    format(dates, 'DATE', 'yyyy-mm-dd'),
    format(value, 'NUMBER', '#,##0.00'),
    clip(below('Message')),
    clip(below('UTM parameters', 'Last non-direct touch')),
    ...protections
      .filter(([description]) => !protectedRanges.some((item) => item.description === description))
      .map(([description, range]) => ({
        addProtectedRange: { protectedRange: { description, range, warningOnly: false } },
      })),
    ...views
      .filter(([title]) => !filterViews.some((item) => item.title === title))
      .map(([title, filterSpecs]) => ({
        addFilterView: {
          filter: {
            title,
            range: {
              sheetId,
              startRowIndex: 0,
              startColumnIndex: 0,
              endColumnIndex: headings.length,
            },
            filterSpecs,
          },
        },
      })),
  ];
}

// Run after a verified migration. Existing protections and views with these names are kept.
function setupSalesPipeline_() {
  const { id } = settings_();
  locked_(() => {
    if (inspectCrm_(id).report.state !== 'migrated')
      throw ownerError_('Migrate the enquiry tab and run checkCrm_ first');
    const tab = enquiryTab_(id, ',protectedRanges(description),filterViews(title)');
    Sheets.Spreadsheets.batchUpdate({ requests: salesRequests_(tab.properties.sheetId, tab) }, id);
  });
  console.log('Sales columns are ready. Check the protected ranges and sharing settings.');
}
