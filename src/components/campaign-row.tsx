import { TableCell, TableRow } from "@/components/ui/table";
import type { CampaignRowView } from "@/server/projections/admin-brand-detail";
import { LevelBadge } from "./level-badge";

// One campaign, with the review badge when Decision 4's review rule flags it.
export function CampaignRow({ row }: { row: CampaignRowView }) {
  const figures = [row.spend, row.newCustomers, row.costPerNewCustomer, row.revenuePerDollar];
  return (
    <TableRow data-campaign={row.campaign}>
      <TableCell className="font-medium">
        <span className="flex items-center gap-2">
          {row.campaign}
          {row.isForReview && <LevelBadge level="review" />}
        </span>
      </TableCell>
      {figures.map((figure, index) => (
        <TableCell key={`${row.campaign}-${index}`} className="text-right tabular-nums">
          {figure}
        </TableCell>
      ))}
    </TableRow>
  );
}
