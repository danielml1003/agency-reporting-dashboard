import Link from "next/link";
import { DataIssueEntryView } from "@/components/data-issue-entry";
import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadDataIssuesView } from "@/server/projections/data-issues";
import { SignOutButton } from "../../sign-out-button";

// The data-issues log (Decision 2), read from the data_issues table. No
// page-level metadata, as on the overview.
export default async function DataIssuesPage() {
  requireAdmin(await readSession());
  const view = await loadDataIssuesView();
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link href="/admin" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            ← Admin overview
          </Link>
          <h1 className="text-2xl font-semibold">Data issues</h1>
          <p className="text-sm text-muted-foreground">
            {view.summary}. The workbook is never edited: each fix is detected from the data, applied when the data is
            loaded, and logged here with its evidence.
          </p>
        </div>
        <SignOutButton />
      </header>
      <ol className="flex flex-col gap-4">
        {view.entries.map((entry, index) => (
          <li key={entry.key}>
            <DataIssueEntryView entry={entry} number={index + 1} />
          </li>
        ))}
      </ol>
    </main>
  );
}
