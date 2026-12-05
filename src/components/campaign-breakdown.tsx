import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { CampaignBreakdownView } from "@/server/projections/admin-brand-detail";
import { CampaignRow } from "./campaign-row";

const HEADINGS = ["Spend", "New customers", "Cost per new customer", "Revenue per $1"];

// The admin-overview spec: each campaign's results, or why there are none.
// divide-y draws one rule between the heading, the table and each note,
// whichever of them a brand has.
export function CampaignBreakdown({ breakdown }: { breakdown: CampaignBreakdownView }) {
  return (
    <section aria-labelledby="campaigns-heading" className="divide-y overflow-hidden rounded-lg border bg-card shadow-xs">
      <h2 id="campaigns-heading" className="px-5 py-3.5 text-section">
        Campaigns · {breakdown.periodLabel}
      </h2>
      {breakdown.rows && (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Campaign</TableHead>
              {HEADINGS.map((heading) => (
                <TableHead key={heading} className="text-right">
                  {heading}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {breakdown.rows.map((row) => (
              <CampaignRow key={row.campaign} row={row} />
            ))}
          </TableBody>
        </Table>
      )}
      {breakdown.notes.map((note) => (
        <p key={note} className="px-5 py-3 text-sm text-muted-foreground">
          {note}
        </p>
      ))}
    </section>
  );
}
