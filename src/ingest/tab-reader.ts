import type { CellValue, Row } from "exceljs";
import type { Worksheet } from "./workbook";

// A cell exactly as the workbook stores it. Nothing here converts a value:
// text stays text, so the cleaning step can see and log values stored the
// wrong way, such as spend typed as "$4,667.65" (Decision 2).
export type RawCell = string | number | Date | null;

export type RawRow<Field extends string> = { readonly rowNumber: number } & { readonly [K in Field]: RawCell };

type Column = { columnNumber: number; header: string };

// Every weekly and daily tab has a title in row 1 and its headers in row 2.
const HEADER_ROW = 2;

// Reads every row below the headers, including total rows, into the fields
// named by `headers` (field name -> header text). Columns are found by their
// header text, so a moved column still reads correctly and a missing one fails.
export function readTab<Field extends string>(worksheet: Worksheet, headers: Record<Field, string>): RawRow<Field>[] {
  const columns = findColumns(worksheet, headers);
  const rows: RawRow<Field>[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > HEADER_ROW) {
      rows.push(readRow(worksheet.name, row, columns));
    }
  });
  return rows;
}

function findColumns<Field extends string>(worksheet: Worksheet, headers: Record<Field, string>): Record<Field, Column> {
  const found = new Map<string, number>();
  worksheet.getRow(HEADER_ROW).eachCell((cell, columnNumber) => {
    const header = String(cell.value).trim();
    if (found.has(header)) {
      throw new Error(`The "${worksheet.name}" tab has two "${header}" columns in row ${HEADER_ROW}.`);
    }
    found.set(header, columnNumber);
  });
  return mapFields(headers, (header) => {
    const columnNumber = found.get(header);
    if (columnNumber === undefined) {
      throw new Error(`The "${worksheet.name}" tab has no "${header}" column in row ${HEADER_ROW}.`);
    }
    return { columnNumber, header };
  });
}

function readRow<Field extends string>(tab: string, row: Row, columns: Record<Field, Column>): RawRow<Field> {
  const cells = mapFields(columns, ({ columnNumber, header }) =>
    toRawCell(row.getCell(columnNumber).value, `"${tab}" tab, row ${row.number}, column "${header}"`),
  );
  return { rowNumber: row.number, ...cells };
}

function toRawCell(value: CellValue, context: string): RawCell {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "string" || typeof value === "number" || value instanceof Date) {
    return value;
  }
  throw new Error(`${context}: expected a number, text, a date or an empty cell, found ${JSON.stringify(value)}.`);
}

// Builds a record with one entry per field of `source`, converted.
function mapFields<Field extends string, From, To>(
  source: Record<Field, From>,
  convert: (value: From) => To,
): Record<Field, To> {
  const result: Partial<Record<Field, To>> = {};
  for (const field in source) {
    result[field] = convert(source[field]);
  }
  if (!hasEveryField(result, source)) {
    throw new Error("Internal error: a field was not converted.");
  }
  return result;
}

function hasEveryField<Field extends string, To>(
  result: Partial<Record<Field, To>>,
  source: Record<Field, unknown>,
): result is Record<Field, To> {
  return Object.keys(source).every((field) => field in result);
}
