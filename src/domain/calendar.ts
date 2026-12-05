import type { IsoDate } from "./report-data";

export const DAYS_PER_WEEK = 7;

const MS_PER_DAY = 86_400_000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

// Dates are handled at midnight UTC, so no time zone can move a day.
function toUtc(date: IsoDate): Date {
  const utc = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(utc.getTime())) {
    throw new Error(`${JSON.stringify(date)} is not a "YYYY-MM-DD" date.`);
  }
  return utc;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(toUtc(date).getTime() + days * MS_PER_DAY).toISOString().slice(0, 10);
}

// Whole days from `start` to `end`; negative when `end` comes first.
export function daysFrom(start: IsoDate, end: IsoDate): number {
  return Math.round((toUtc(end).getTime() - toUtc(start).getTime()) / MS_PER_DAY);
}

export function weekdayName(date: IsoDate): string {
  return WEEKDAYS[toUtc(date).getUTCDay()];
}

// "22 Nov"
export function formatDayMonth(date: IsoDate): string {
  const utc = toUtc(date);
  return `${utc.getUTCDate()} ${MONTHS[utc.getUTCMonth()]}`;
}

// "Sunday 22 Nov"
export function formatWeekdayDayMonth(date: IsoDate): string {
  return `${weekdayName(date)} ${formatDayMonth(date)}`;
}

// "Wednesday 2 Dec 2026"
export function formatFullDate(date: IsoDate): string {
  return `${formatWeekdayDayMonth(date)} ${toUtc(date).getUTCFullYear()}`;
}
