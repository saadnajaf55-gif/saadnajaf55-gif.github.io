import assert from 'node:assert/strict';

/** A cell containing a formula. Plain strings are literal text, even when they start with "=". */
export const formula = (text, value = '') => ({ formula: text, value });

const isFormula = (cell) => cell !== null && typeof cell === 'object';
const columnIndex = (letters) =>
  [...letters].reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;

/** Parse the A1 forms used by the scripts. Missing bounds are open-ended. */
function parseRange(range, title) {
  const [tab, cells] = range.split('!');
  assert.equal(tab, `'${title}'`);
  const [, startColumn, startRow, , endColumn, endRow] = (cells ?? '1:1000000').match(
    /^([A-Z]*)(\d*)(:([A-Z]*)(\d*))?$/,
  );
  const single = cells && !cells.includes(':');
  const lastColumn = single ? startColumn : endColumn;
  const lastRow = single ? startRow : endRow;
  return {
    top: startRow ? Number(startRow) - 1 : 0,
    bottom: lastRow ? Number(lastRow) : Infinity,
    left: startColumn ? columnIndex(startColumn) : 0,
    right: lastColumn ? columnIndex(lastColumn) + 1 : Infinity,
  };
}

function trimEnd(cells, empty) {
  const last = cells.findLastIndex((cell) => !empty(cell));
  return cells.slice(0, last + 1);
}

/**
 * An in-memory model of the Sheets v4 calls used by the scripts. `rows` is the raw storage.
 * It checks spreadsheet and tab names, grid limits and RAW writes, and omits trailing blanks
 * as the service does. It does not prove how Google's service behaves.
 */
export function createSpreadsheet({ id, tab, rows, mock }) {
  const checkId = (requested) => assert.equal(requested, id());
  const checkGrid = (columns) => {
    if (columns > tab.gridProperties.columnCount) throw Error('Range exceeds grid limits');
  };
  const read = (range, { valueRenderOption = 'FORMATTED_VALUE' } = {}) => {
    const { top, bottom, left, right } = parseRange(range, tab.title);
    checkGrid(left + 1);
    const values = rows.slice(top, bottom).map((row) =>
      trimEnd(
        Array.from(row ?? [], (cell) => {
          if (isFormula(cell)) return valueRenderOption === 'FORMULA' ? cell.formula : cell.value;
          return cell ?? '';
        }).slice(left, right),
        (cell) => cell === '',
      ),
    );
    const result = trimEnd(values, (row) => !row.length);
    return result.length ? { range, values: result } : { range };
  };
  const write = (rowIndex, columnStart, cells) => {
    checkGrid(columnStart + cells.length);
    while (rows.length <= rowIndex) rows.push([]);
    const row = rows[rowIndex];
    while (row.length < columnStart) row.push('');
    cells.forEach((cell, i) => (row[columnStart + i] = cell));
  };

  const values = {
    get: mock((requested, range, options) => {
      checkId(requested);
      return read(range, options);
    }),
    batchGet: mock((requested, { ranges, ...options }) => {
      checkId(requested);
      return { valueRanges: ranges.map((range) => read(range, options)) };
    }),
    append: mock((body, requested, range, options) => {
      checkId(requested);
      assert.equal(options.valueInputOption, 'RAW');
      assert.equal(options.insertDataOption, 'INSERT_ROWS');
      const { left, right } = parseRange(range, tab.title);
      assert.equal(left, 0);
      assert.equal(body.values.length, 1);
      assert.equal(body.values[0].length, right);
      checkGrid(right);
      rows.push([...body.values[0]]);
      return {
        updates: {
          updatedRows: 1,
          updatedRange: range.replace(/!A:([A-Z]+)$/, `!A${rows.length}:$1${rows.length}`),
        },
      };
    }),
    update: mock((body, requested, range, options) => {
      checkId(requested);
      assert.equal(options.valueInputOption, 'RAW');
      const { top, left } = parseRange(range, tab.title);
      body.values.forEach((cells, i) => write(top + i, left, cells));
    }),
  };

  const apply = {
    appendDimension: ({ sheetId, dimension, length }) => {
      assert.equal(sheetId, tab.sheetId);
      assert.equal(dimension, 'COLUMNS');
      tab.gridProperties.columnCount += length;
    },
    updateCells: ({ start, rows: cells, fields }) => {
      assert.equal(start.sheetId, tab.sheetId);
      assert.equal(fields, 'userEnteredValue');
      cells.forEach((row, i) =>
        write(
          start.rowIndex + i,
          start.columnIndex,
          row.values.map(({ userEnteredValue }) => userEnteredValue.stringValue),
        ),
      );
    },
    addProtectedRange: ({ protectedRange }) => (tab.protectedRanges ??= []).push(protectedRange),
    addFilterView: ({ filter }) => (tab.filterViews ??= []).push(filter),
    updateSheetProperties: () => {},
    setDataValidation: () => {},
    repeatCell: () => {},
  };
  const batchUpdate = mock(({ requests }, requested) => {
    checkId(requested);
    // Google applies a batch completely or not at all.
    const before = structuredClone({ tab, rows });
    try {
      for (const request of requests) {
        const [[kind, details]] = Object.entries(request);
        assert.ok(apply[kind], 'Unsupported request ' + kind);
        apply[kind](details);
      }
    } catch (error) {
      Object.assign(tab, before.tab);
      rows.splice(0, rows.length, ...before.rows);
      throw error;
    }
  });
  const get = mock((requested) => {
    checkId(requested);
    const { merges, protectedRanges, filterViews, ...properties } = tab;
    return structuredClone({
      sheets: [
        { properties: { sheetId: 0, title: 'Another tab', gridProperties: { columnCount: 26 } } },
        { properties, merges, protectedRanges, filterViews },
      ],
    });
  });
  return { get, batchUpdate, Values: values };
}
