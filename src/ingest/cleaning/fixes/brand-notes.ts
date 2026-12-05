import { weekKey } from "../source-data";

// Sentences the agency wrote for a brand to read beside one of its weeks
// (Decision 7), keyed by brand slug and week. The internal comment that
// explains a week stays internal (Decision 9); this is the brand-facing version.
const AGENCY_NOTES: Readonly<Record<string, string>> = {
  [`lumera:${weekKey({ year: 2026, weekNumber: 45 })}`]: "Orders weren't recorded after the checkout page change.",
};

// Decision 8: an untracked week the agency hasn't written a note for.
export const NOT_TRACKED_NOTE = "Orders weren't recorded this week, so its results aren't tracked.";

export function agencyNote(brandSlug: string, week: { year: number; weekNumber: number }): string | undefined {
  return AGENCY_NOTES[`${brandSlug}:${weekKey(week)}`];
}
