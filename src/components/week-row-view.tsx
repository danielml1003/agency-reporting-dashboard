import { TableCell, TableRow } from "@/components/ui/table";
import type { TableColumn, WeekRow } from "@/server/projections/admin-brand-detail";
import { ValueCell } from "./value-cell";
import { WeekLabel } from "./week-label";

// A week's row, then, when the log explains the week, a row with its sentences.
export function WeekRowView({ row, columns }: { row: WeekRow; columns: readonly TableColumn[] }) {
  return (
    <>
      <TableRow data-week={row.key}>
        <TableCell className="sticky left-0 bg-background align-top">
          <WeekLabel row={row} />
        </TableCell>
        {row.cells.map((cell, index) => (
          <ValueCell key={columns[index].label} cell={cell} column={columns[index]} />
        ))}
      </TableRow>
      {row.sentences.length > 0 && (
        <TableRow data-week-note={row.key}>
          <TableCell colSpan={columns.length + 1} className="whitespace-normal pt-0 text-xs text-muted-foreground">
            {row.sentences.join(" ")}
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
