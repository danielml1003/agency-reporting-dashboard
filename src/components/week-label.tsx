import { Badge } from "@/components/ui/badge";
import type { WeekRow } from "@/server/projections/admin-brand-detail";

// The week and its marks: "Corrected", "Not tracked", "3 days so far".
export function WeekLabel({ row }: { row: Pick<WeekRow, "weekLabel" | "marks"> }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="font-medium">{row.weekLabel}</span>
      {row.marks.map((mark) => (
        <Badge key={mark} variant="outline" className="text-[11px]">
          {mark}
        </Badge>
      ))}
    </div>
  );
}
