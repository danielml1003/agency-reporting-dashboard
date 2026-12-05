import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WeeklyTableView } from "@/server/projections/admin-brand-detail";
import { WeekRowView } from "./week-row-view";

// The weekly table both views share; the projection chooses the columns. It
// scrolls sideways under a sticky week column, and fades over its last 6rem
// while more columns lie beyond it, wide enough to read as "more this way".
// The scrolling area is a region named by the section's heading and takes
// focus, so the hidden columns are reachable from the keyboard in every
// browser. Its focus ring goes on the panel: on the area itself the sticky
// week column and the fade would cover parts of it.
export function WeeklyTable({ table, labelledBy }: { table: WeeklyTableView; labelledBy: string }) {
  const scrollArea = {
    role: "region",
    tabIndex: 0,
    "aria-labelledby": labelledBy,
    className: "focus-visible:outline-none",
  };
  return (
    <div className="overflow-hidden rounded-lg border bg-card shadow-xs has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid [&_[data-slot=table-container]]:scroll-fade-e [&_[data-slot=table-container]]:[--scroll-fade-size:6rem]">
      <Table aria-labelledby={labelledBy} containerProps={scrollArea}>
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
