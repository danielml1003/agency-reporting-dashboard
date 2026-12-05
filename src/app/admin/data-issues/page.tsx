import { DataIssueEntryView } from "@/components/data-issue-entry";
import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadDataIssuesView } from "@/server/projections/data-issues";
import { AdminRail } from "../admin-rail";

// The data-issues log (Decision 2), read from the data_issues table. No
// page-level metadata, as on the overview. The rail leads back to the overview.
export default async function DataIssuesPage() {
  requireAdmin(await readSession());
  const view = await loadDataIssuesView();
  return (
    <div className="flex flex-1">
      <AdminRail current="data-issues" />
      {/* The same frame as the overview, so the title stays put when the rail
          switches pages; the log itself keeps a reading width. */}
      <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-8 py-6">
        <header className="flex max-w-3xl flex-col gap-1">
          <h1 className="text-title">Data issues</h1>
          <p className="text-sm text-muted-foreground">
            {view.summary}. The workbook is never edited: each fix is detected from the data, applied when the data is
            loaded, and logged here with its evidence.
          </p>
        </header>
        <ol className="flex max-w-3xl flex-col gap-4">
          {view.entries.map((entry, index) => (
            <li key={entry.key}>
              <DataIssueEntryView entry={entry} number={index + 1} />
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
