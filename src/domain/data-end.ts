import { addDays } from "./calendar";
import type { IsoDate, Week } from "./report-data";

type CoveredWeek = Pick<Week, "startDate" | "daysCovered">;

// CLAUDE.md: the app takes its dates from the data, never from the clock. The
// data ends on the last day any week covers; a partial week covers fewer than
// seven days (Decision 2, issue 6).
export function lastDayWithData(weeks: readonly CoveredWeek[]): IsoDate {
  const lastDays = weeks.map((week) => addDays(week.startDate, week.daysCovered - 1)).sort();
  const lastDay = lastDays.at(-1);
  if (lastDay === undefined) throw new Error("There are no weeks, so the data has no last day.");
  return lastDay;
}
