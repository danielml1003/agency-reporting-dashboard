import type { DataIssue, OriginalValues } from "./report-data";

// What the data-issues log says about one of a brand's weeks: the values the
// brand was originally sent, where a fix changed them (Decision 7), and the
// plain sentences that explain the week to the brand (Decisions 7 and 8).
export type WeekNote = {
  originalValues: OriginalValues | null;
  sentences: string[];
};

type NoteIssue = Pick<DataIssue, "key" | "brandSlug" | "weekNumbers" | "originalValues" | "brandNote">;

// Keyed by week number. A week with original values is "corrected".
export function weekNotes(issues: readonly NoteIssue[], brandSlug: string): Map<number, WeekNote> {
  const notes = new Map<number, WeekNote>();
  for (const issue of issues.filter((candidate) => candidate.brandSlug === brandSlug)) {
    if (issue.originalValues !== null && issue.weekNumbers.length !== 1) {
      throw new Error(`Data issue ${issue.key} has original values for ${issue.weekNumbers.length} weeks; it needs exactly one.`);
    }
    issue.weekNumbers.forEach((weekNumber) => notes.set(weekNumber, withIssue(notes.get(weekNumber), issue)));
  }
  return new Map([...notes].filter(([, note]) => note.originalValues !== null || note.sentences.length > 0));
}

function withIssue(note: WeekNote | undefined, issue: NoteIssue): WeekNote {
  const originalValues =
    issue.originalValues === null ? (note?.originalValues ?? null) : { ...note?.originalValues, ...issue.originalValues };
  const sentences = [...(note?.sentences ?? []), ...(issue.brandNote === null ? [] : [issue.brandNote])];
  return { originalValues, sentences };
}
