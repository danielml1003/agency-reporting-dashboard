import { TableCell as Cell } from "@/components/ui/table";
import type { TableCell, TableColumn } from "@/server/projections/admin-brand-detail";

// One figure in a weekly table, with what the brand was told where a fix
// changed it (Decision 7).
export function ValueCell({ cell, column }: { cell: TableCell; column: TableColumn }) {
  const align = column.isText ? "min-w-56 whitespace-normal text-left" : "text-right tabular-nums";
  return (
    <Cell className={`align-top ${align}`}>
      {cell.text}
      {cell.reportSaid && <span className="block text-xs text-muted-foreground">({cell.reportSaid})</span>}
    </Cell>
  );
}
