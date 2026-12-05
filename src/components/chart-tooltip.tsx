import type { ChartPoint } from "@/server/projections/admin-brand-detail";

type TooltipProps = { active?: boolean; payload?: ReadonlyArray<{ payload?: ChartPoint }> };

// The week and its worded figure, as the projection wrote it. A status region,
// as Recharts' own tooltip is, so moving through the weeks with the arrow keys
// reads each one out.
export function ChartTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div role="status" aria-live="polite" className="rounded-md border bg-popover px-3 py-2 text-label text-popover-foreground shadow-md">
      <p className="font-medium">Week of {point.weekLabel}</p>
      <p>{point.text}</p>
    </div>
  );
}
