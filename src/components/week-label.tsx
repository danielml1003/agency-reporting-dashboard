import { Badge } from "@/components/ui/badge";
import type { WeekRow } from "@/server/projections/admin-brand-detail";

// "Corrected" (the projection's MARK_CORRECTED) takes the corrected tint, to
// match its cells; "Not tracked" and "3 days so far" stay neutral.
const MARK_STYLES: Partial<Record<string, string>> = {
  Corrected: "border-corrected/20 bg-corrected-soft text-corrected",
};
const NEUTRAL_MARK = "border-border text-subtle-foreground";

// The week and its marks: "Corrected", "Not tracked", "3 days so far".
export function WeekLabel({ row }: { row: Pick<WeekRow, "weekLabel" | "marks"> }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="font-medium">{row.weekLabel}</span>
      {row.marks.map((mark) => (
        <Badge key={mark} variant="outline" className={MARK_STYLES[mark] ?? NEUTRAL_MARK}>
          {mark}
        </Badge>
      ))}
    </div>
  );
}
