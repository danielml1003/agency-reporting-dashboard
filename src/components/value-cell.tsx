import { TableCell as Cell } from "@/components/ui/table";
import type { TableCell, TableColumn } from "@/server/projections/admin-brand-detail";

// One figure in a weekly table, with what the brand was told where a fix
// changed it (Decision 7). A changed cell is tinted, and its old figure is in
// the subtle slate-600, which keeps 4.5:1 on the tint.
export function ValueCell({ cell, column }: { cell: TableCell; column: TableColumn }) {
  const align = column.isText ? "min-w-56 whitespace-normal text-left" : "text-right";
  const tint = cell.reportSaid ? "bg-corrected-soft" : "";
  return (
    <Cell className={`align-top ${align} ${tint}`}>
      {cell.text}
      {cell.reportSaid && <span className="block text-label text-subtle-foreground">({cell.reportSaid})</span>}
    </Cell>
  );
}
