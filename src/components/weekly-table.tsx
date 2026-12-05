import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WeeklyTableView } from "@/server/projections/admin-brand-detail";
import { WeekRowView } from "./week-row-view";

// The weekly table both views share; the projection chooses the columns.
export function WeeklyTable({ table }: { table: WeeklyTableView }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="sticky left-0 bg-background">Week</TableHead>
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
  );
}
