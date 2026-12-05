import "server-only";

// Decision 9: every key a brand report may hold, at any depth. The report is
// built field by field from what this list allows, and checked against it
// before it leaves the projection, so a field added to the internal data
// can never reach a brand page by accident.
export const BRAND_REPORT_KEYS: ReadonlySet<string> = new Set([
  // The brand's name, and the banner about its own balance.
  "name",
  "banner",
  "state",
  "text",
  // The period switch.
  "periods",
  "selected",
  "options",
  "id",
  "label",
  // The period summary.
  "summary",
  "periodLabel",
  "coverage",
  "figures",
  "value",
  "details",
  // The chart of weekly cost per new customer against the brand's target,
  // with the untracked week's estimate.
  "chart",
  "targetDollars",
  "targetText",
  "points",
  "weekLabel",
  "costDollars",
  "estimateDollars",
  "notes",
  // The weekly table: Decision 9's columns, with corrected marks and notes.
  "table",
  "columns",
  "isText",
  "rows",
  "key",
  "marks",
  "sentences",
  "cells",
  "reportSaid",
]);

// Throws, naming the brand and the keys, when a report holds a key that is
// not on the allowlist.
export function assertOnlyAllowlistedKeys(report: object, brandName: string): void {
  const unlisted = [...new Set(keysOf(report))].filter((key) => !BRAND_REPORT_KEYS.has(key));
  if (unlisted.length > 0) {
    throw new Error(`The report for ${brandName} holds keys that are not on the allowlist: ${unlisted.join(", ")}.`);
  }
}

// Every key in a value, at any depth.
export function keysOf(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(keysOf);
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => [key, ...keysOf(child)]);
}
