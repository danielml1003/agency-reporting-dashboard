import { formatDollars } from "@/domain/money";
import type { ReportedField } from "@/domain/report-data";

// "week 45", "weeks 39 and 41", "weeks 37, 38 and 39"
export function formatWeeks(weekNumbers: readonly number[]): string {
  if (weekNumbers.length === 1) return `week ${weekNumbers[0]}`;
  return `weeks ${joinWithAnd(weekNumbers.map(String))}`;
}

// "twice", "3 times"
export function formatTimes(count: number): string {
  return count === 2 ? "twice" : `${count} times`;
}

export function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

const FIELD_LABELS: Record<ReportedField, string> = {
  spendCents: "spend",
  impressions: "impressions",
  linkClicks: "link clicks",
  metaPurchases: "Meta purchases",
  orders: "orders",
  newCustomers: "new customers",
  revenueCents: "revenue",
  feeCents: "fee",
};

// "spend $5,195.32", "167 new customers"
export function formatFieldValue(field: ReportedField, value: number): string {
  if (field.endsWith("Cents")) return `${FIELD_LABELS[field]} ${formatDollars(value)}`;
  return `${value.toLocaleString("en-US")} ${FIELD_LABELS[field]}`;
}

// "spend $5,195.32, 167 new customers and revenue $15,003.25"
export function formatFieldValues(values: { readonly [Field in ReportedField]?: number }): string {
  const entries = Object.entries(values).flatMap(([field, value]) =>
    isReportedField(field) && value !== undefined ? [formatFieldValue(field, value)] : [],
  );
  return joinWithAnd(entries);
}

function isReportedField(field: string): field is ReportedField {
  return field in FIELD_LABELS;
}
