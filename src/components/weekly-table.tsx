import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WeeklyTableView } from "@/server/projections/admin-brand-detail";
import { WeekRowView } from "./week-row-view";

// The weekly table both views share; the projection chooses the columns. It
// scrolls sideways under a sticky week column, and fades at the edge while
// more columns lie beyond it.
export function WeeklyTable({ table }: { table: WeeklyTableView }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card shadow-xs [&_[data-slot=table-container]]:scroll-fade-e">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="sticky left-0 z-10 bg-card">Week</TableHead>
            {table.columns.map((column) => (
              <TableHead key={column.label} className={column.isText ? "text-left" : "text-right"}>
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.rows.map((row) => (
            <WeekRowView key={row.key} row={row} columns={table.columns} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
