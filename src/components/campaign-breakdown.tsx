import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { CampaignBreakdownView } from "@/server/projections/admin-brand-detail";
import { CampaignRow } from "./campaign-row";

const HEADINGS = ["Spend", "New customers", "Cost per new customer", "Revenue per $1"];

// The admin-overview spec: each campaign's results, or why there are none.
export function CampaignBreakdown({ breakdown }: { breakdown: CampaignBreakdownView }) {
  return (
    <section aria-labelledby="campaigns-heading" className="flex flex-col gap-3">
      <h2 id="campaigns-heading" className="text-lg font-semibold">
        Campaigns · {breakdown.periodLabel}
      </h2>
      {breakdown.rows && (
        <Table>
          <TableHeader>
            <TableRow>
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
        <p key={note} className="text-sm text-muted-foreground">
          {note}
        </p>
      ))}
    </section>
  );
}
