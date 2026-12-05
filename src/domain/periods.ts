import type { Week } from "./report-data";

// Decision 3: the four periods a view can show. Weeks are oldest first; the
// last week in the data is the current one, which may be partial.
export const PERIOD_IDS = ["this-week", "last-week", "last-4-weeks", "since-start"] as const;

export type PeriodId = (typeof PERIOD_IDS)[number];

export const PERIOD_LABELS: Record<PeriodId, string> = {
  "this-week": "This week so far",
  "last-week": "Last week",
  "last-4-weeks": "Last 4 weeks",
  "since-start": "Since start",
};

export const DEFAULT_PERIOD: PeriodId = "last-4-weeks";

// Decision 4: the attention rules always use this window, whatever a view shows.
export const RECENT_WEEKS = 4;

type PeriodWeek = Pick<Week, "weekNumber">;

export function isPeriodId(value: string): value is PeriodId {
  return PERIOD_IDS.some((id) => id === value);
}

// The period a URL asks for: the default when it names none of the four.
export function periodFromUrl(value: string | string[] | undefined): PeriodId {
  return typeof value === "string" && isPeriodId(value) ? value : DEFAULT_PERIOD;
}

// The weeks a period covers: the current week, the week before it, the last
// four weeks, or every week.
export function weeksInPeriod<W extends PeriodWeek>(weeks: readonly W[], period: PeriodId): W[] {
  const { from, to } = periodBounds(weeks.length, period);
  return weeks.slice(from, to);
}

// The period of the same length just before `period`, for the trend
// (Decision 3). Empty for Since start, and when the data starts too late.
export function previousPeriodWeeks<W extends PeriodWeek>(weeks: readonly W[], period: PeriodId): W[] {
  if (period === "since-start") return [];
  const { from, to } = periodBounds(weeks.length, period);
  const length = to - from;
  return from - length < 0 ? [] : weeks.slice(from - length, from);
}

function periodBounds(weekCount: number, period: PeriodId): { from: number; to: number } {
  const bounds: Record<PeriodId, { from: number; to: number }> = {
    "this-week": { from: weekCount - 1, to: weekCount },
    "last-week": { from: weekCount - 2, to: weekCount - 1 },
    "last-4-weeks": { from: weekCount - RECENT_WEEKS, to: weekCount },
    "since-start": { from: 0, to: weekCount },
  };
  const { from, to } = bounds[period];
  return { from: Math.max(from, 0), to: Math.max(to, 0) };
}
