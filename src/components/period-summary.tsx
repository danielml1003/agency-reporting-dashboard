import type { PeriodSummary } from "@/server/projections/brand-report";
import { FigureList } from "./figure-list";

// The brand-report spec's period summary: which weeks it covers, then the
// period's figures, in one panel.
export function PeriodSummaryView({ summary }: { summary: PeriodSummary }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs">
      <p className="text-sm text-muted-foreground">
        {summary.periodLabel} · {summary.coverage}
      </p>
      <FigureList figures={summary.figures} className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5" />
    </div>
  );
}
