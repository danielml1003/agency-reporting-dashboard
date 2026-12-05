import type { DataIssueEntry } from "@/server/projections/data-issues";
import { ToldMark } from "./told-mark";

// One source error: what was wrong, the evidence, the fix, and whether the
// brand was told something different before (Decision 2).
export function DataIssueEntryView({ entry, number }: { entry: DataIssueEntry; number: number }) {
  const facts = [
    { term: "Brand", detail: entry.brand },
    { term: "Weeks", detail: entry.weeks },
    { term: "Evidence", detail: entry.evidence },
    { term: "Fix", detail: entry.fix },
    { term: "Changes what the brand was told", detail: <ToldMark answer={entry} /> },
  ];
  return (
    <article aria-labelledby={`issue-${entry.key}`} data-issue={entry.key} className="flex flex-col gap-3 rounded-lg border bg-card p-5 shadow-xs">
      <h2 id={`issue-${entry.key}`} className="text-section">
        {number}. {entry.issue}
      </h2>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[14rem_1fr]">
        {facts.map((fact) => (
          <div key={fact.term} className="contents">
            <dt className="text-muted-foreground">{fact.term}</dt>
            <dd>{fact.detail}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
