import { isSameMeasure } from "@/domain/measures";
import { isSameAmount } from "@/domain/money";
import { MEASURE_FIELDS, type OriginalValues, type ReportedField, type Week } from "@/domain/report-data";
import type { ReportedWeek } from "./source-data";

export const REPORTED_FIELDS: readonly ReportedField[] = [...MEASURE_FIELDS, "feeCents"];

// Decision 7: what the brand was sent for this week, on every field where it
// differs from the cleaned week. Null when the brand tab agrees, or has no
// row for the week.
export function brandTabDifferences(
  reported: ReportedWeek | undefined,
  week: Pick<Week, ReportedField>,
  fields: readonly ReportedField[] = REPORTED_FIELDS,
): OriginalValues | null {
  if (!reported) return null;
  const differing = fields.filter((field) => !isSameReported(field, reported[field], week[field]));
  if (differing.length === 0) return null;
  return Object.fromEntries(differing.map((field) => [field, reported[field]]));
}

function isSameReported(field: ReportedField, first: number, second: number): boolean {
  return field === "feeCents" ? isSameAmount(first, second) : isSameMeasure(field, first, second);
}
