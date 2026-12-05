import { DAYS_PER_WEEK } from "./calendar";

// Small text helpers shared by the data-issues log, the attention list and the views.

// "a, b and c"
export function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// "week 45", "weeks 39 and 41", "weeks 37 to 39" for consecutive weeks
export function formatWeeks(weekNumbers: readonly number[]): string {
  if (weekNumbers.length === 1) return `week ${weekNumbers[0]}`;
  const isConsecutive = weekNumbers.every((number, index) => index === 0 || number === weekNumbers[index - 1] + 1);
  if (isConsecutive && weekNumbers.length > 2) return `weeks ${weekNumbers[0]} to ${weekNumbers[weekNumbers.length - 1]}`;
  return `weeks ${joinWithAnd(weekNumbers.map(String))}`;
}

// "3.2 days" under a week, where part of a day matters; "24 days" beyond.
export function formatDaysLeft(daysLeft: number): string {
  return daysLeft < DAYS_PER_WEEK ? `${daysLeft.toFixed(1)} days` : `${Math.round(daysLeft)} days`;
}

// Decision 2, issue 6: how a partial week is labelled wherever it shows.
export function formatDaysSoFar(daysCovered: number): string {
  return `${daysCovered} days so far`;
}

// "up 130%", "down 12%", "unchanged": a change given as a fraction, for display only.
export function formatChange(fraction: number): string {
  const percent = Math.round(Math.abs(fraction) * 100);
  if (percent === 0) return "unchanged";
  return `${fraction < 0 ? "down" : "up"} ${percent}%`;
}

// "12,345": a count, for display only.
export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

// "1.23%": a fraction as a percentage with two decimals, for display only.
export function formatPercent(fraction: number): string {
  return `${(fraction * 100).toFixed(2)}%`;
}

// "9 data issues found and fixed": the attention item and the log's page say the same.
export function formatDataIssueCount(count: number): string {
  return `${count} data issue${count === 1 ? "" : "s"} found and fixed`;
}
