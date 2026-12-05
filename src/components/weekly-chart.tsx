"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { WeeklyChartView } from "@/server/projections/admin-brand-detail";
import { ChartTooltip } from "./chart-tooltip";
import { DashedBar } from "./dashed-bar";
import { WeekBar } from "./week-bar";

const CHART_HEIGHT = 260;
// Room on the right for the target's label, clear of the bars.
const TARGET_LABEL_SPACE = 96;
// Bars stay slim with room between them, so a row of weeks reads light rather
// than as a block (task 9.6 finish review), and four weeks never fill the width.
const MAX_BAR_WIDTH = 40;
const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };
// Recharts draws bars at layer 300 and the target line at 400. The estimate's
// bar goes above the line, so the line never crosses out its "estimate" label.
const ESTIMATE_LAYER = 450;
// The chart's name, on the figure and on the keyboard-operable chart itself:
// Recharts makes the svg a focusable "application", unnamed unless given one.
const CHART_NAME = "Cost per new customer by week";

function formatTick(value: number): string {
  return `$${value}`;
}

// Decision 17: weekly cost per new customer against the target line, with a
// dashed bar for an untracked week's estimate (Decision 8).
export function WeeklyChart({ chart }: { chart: WeeklyChartView }) {
  return (
    <figure className="flex flex-col gap-3 rounded-lg border bg-card p-5 shadow-xs" aria-label={CHART_NAME}>
      <div style={{ height: CHART_HEIGHT }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart aria-label={CHART_NAME} data={chart.points} margin={{ top: 16, right: TARGET_LABEL_SPACE, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="weekLabel" tickLine={false} axisLine={{ stroke: "var(--input)" }} tick={AXIS_TICK} />
            <YAxis tickFormatter={formatTick} tickLine={false} axisLine={false} tick={AXIS_TICK} width={48} />
            <Tooltip content={ChartTooltip} cursor={{ fill: "var(--muted)" }} />
            <Bar dataKey="costDollars" stackId="week" shape={WeekBar} maxBarSize={MAX_BAR_WIDTH} isAnimationActive={false} />
            <Bar
              dataKey="estimateDollars"
              stackId="week"
              shape={DashedBar}
              maxBarSize={MAX_BAR_WIDTH}
              zIndex={ESTIMATE_LAYER}
              isAnimationActive={false}
            />
            {/* The axis fits the bars by default and drops a target above them,
                so the domain grows to keep the target in view (Decision 17). */}
            <ReferenceLine
              y={chart.targetDollars}
              ifOverflow="extendDomain"
              stroke="var(--chart-target)"
              strokeDasharray="6 4"
              label={{ value: chart.targetText, position: "right", fill: "var(--chart-target)", fontSize: 12, fontWeight: 500 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-col gap-1 text-label text-muted-foreground">
        {chart.notes.map((note) => (
          <span key={note}>{note}</span>
        ))}
      </figcaption>
    </figure>
  );
}
