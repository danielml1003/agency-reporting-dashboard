import type { SourceBrand, SourceWeek, TextCell } from "../source-data";

export const DATE_FIELDS: readonly string[] = ["startDate", "endDate"];

export type TextCellsOfWeek = { week: SourceWeek; cells: readonly TextCell[] };

// The weeks that held text in a wanted field, with those cells.
export function findTextCells(brand: SourceBrand, isWanted: (field: string) => boolean): TextCellsOfWeek[] {
  return brand.weeks
    .map((week) => ({ week, cells: week.textCells.filter((cell) => isWanted(cell.field)) }))
    .filter(({ cells }) => cells.length > 0);
}
