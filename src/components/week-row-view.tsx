import { TableCell, TableRow } from "@/components/ui/table";
import type { TableColumn, WeekRow } from "@/server/projections/admin-brand-detail";
import { ValueCell } from "./value-cell";
import { WeekLabel } from "./week-label";

// A week's row, then, when the log explains the week, a row with its sentences.
// The two read as one week: no rule between them, and the sentences stay in
// view while the table scrolls sideways. The week heads its row, so a screen
// reader names it with every figure, and the sentences describe it.
export function WeekRowView({ row, columns }: { row: WeekRow; columns: readonly TableColumn[] }) {
  const hasNote = row.sentences.length > 0;
  const noteId = `week-note-${row.key}`;
  return (
    <>
      <TableRow data-week={row.key} className={hasNote ? "border-b-0 hover:bg-transparent" : "hover:bg-transparent"}>
        <th
          scope="row"
          aria-describedby={hasNote ? noteId : undefined}
          className="sticky left-0 z-10 h-11 bg-card py-2.5 pr-3 pl-5 text-left align-top font-normal whitespace-nowrap"
        >
          <WeekLabel row={row} />
        </th>
        {row.cells.map((cell, index) => (
          <ValueCell key={columns[index].label} cell={cell} column={columns[index]} />
        ))}
      </TableRow>
      {hasNote && (
        <TableRow data-week-note={row.key} className="hover:bg-transparent">
          <TableCell id={noteId} colSpan={columns.length + 1} className="h-auto whitespace-normal pt-0 pb-3 text-subtle-foreground">
            <span className="sticky left-5 block max-w-3xl">{row.sentences.join(" ")}</span>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
