import "server-only";

import { formatDayMonth } from "@/domain/calendar";
import { isFullWeek } from "@/domain/metrics";
import { ratiosOf, type Ratios } from "@/domain/ratios";
import type { ReportedField, Week } from "@/domain/report-data";
import type { WeekNote } from "@/domain/week-notes";
import { formatDaysSoFar } from "@/domain/wording";

// One cell: its text, and what the brand was originally told where a fix
// changed it (Decision 7).
export type TableCell = { text: string; reportSaid: string | null };

export type WeekRow = {
  key: string;
  weekLabel: string;
  // "Corrected", "Not tracked", "3 days so far".
  marks: string[];
  // The plain sentences that explain the week (Decisions 7 and 8).
  sentences: string[];
  cells: TableCell[];
};

// A text column, such as a comment, wraps and aligns left; figures align right.
export type TableColumn = { label: string; isText: boolean };

export type WeeklyTableView = { columns: TableColumn[]; rows: WeekRow[] };

export type ColumnRow = { week: Week; ratios: Ratios };

// A column a view chooses to show. `reported` names the week field whose
// original value a correction can show beside it.
export type WeeklyColumn = {
  label: string;
  isText?: boolean;
  text: (row: ColumnRow) => string;
  reported?: { field: ReportedField; format: (value: number) => string };
};

export const MARK_CORRECTED = "Corrected";
export const MARK_NOT_TRACKED = "Not tracked";

const NO_VALUE = "–";

export function fieldColumn(label: string, field: ReportedField, format: (value: number) => string): WeeklyColumn {
  return { label, text: ({ week }) => format(week[field]), reported: { field, format } };
}

// Decision 8: an untracked week's results were never recorded, so its cells
// show no value rather than a zero that reads as a real figure.
export function resultColumn(label: string, field: ReportedField, format: (value: number) => string): WeeklyColumn {
  const column = fieldColumn(label, field, format);
  return { ...column, text: (row) => (row.week.notTracked ? NO_VALUE : column.text(row)) };
}

export function ratioColumn(
  label: string,
  pick: (ratios: Ratios) => number | null,
  format: (value: number) => string,
): WeeklyColumn {
  return {
    label,
    text: ({ ratios }) => {
      const value = pick(ratios);
      return value === null ? NO_VALUE : format(value);
    },
  };
}

export type TableInput = {
  weeks: readonly Week[];
  notes: ReadonlyMap<number, WeekNote>;
  columns: readonly WeeklyColumn[];
  weekLabel: (week: Week) => string;
};

export function buildWeeklyTable({ weeks, notes, columns, weekLabel }: TableInput): WeeklyTableView {
  return {
    columns: columns.map((column) => ({ label: column.label, isText: column.isText ?? false })),
    rows: weeks.map((week) => {
      const note = notes.get(week.weekNumber);
      const row = { week, ratios: ratiosOf(week) };
      return {
        key: `${week.year}-${week.weekNumber}`,
        weekLabel: weekLabel(week),
        marks: weekMarks(week, note),
        sentences: note?.sentences ?? [],
        cells: columns.map((column) => ({ text: column.text(row), reportSaid: reportSaid(column, note) })),
      };
    }),
  };
}

// "Week of 16 Nov"
export function weekOfLabel(week: Pick<Week, "startDate">): string {
  return `Week of ${formatDayMonth(week.startDate)}`;
}

function weekMarks(week: Week, note: WeekNote | undefined): string[] {
  return [
    note?.originalValues ? MARK_CORRECTED : null,
    week.notTracked ? MARK_NOT_TRACKED : null,
    isFullWeek(week) ? null : formatDaysSoFar(week.daysCovered),
  ].filter((mark) => mark !== null);
}

function reportSaid(column: WeeklyColumn, note: WeekNote | undefined): string | null {
  const original = column.reported && note?.originalValues?.[column.reported.field];
  if (!column.reported || original === undefined || original === null) return null;
  return `report said ${column.reported.format(original)}`;
}
