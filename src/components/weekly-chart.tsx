"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { WeeklyChartView } from "@/server/projections/admin-brand-detail";
import { ChartTooltip } from "./chart-tooltip";
import { DashedBar } from "./dashed-bar";

const CHART_HEIGHT = 260;
const BAR_COLOR = "#38bdf8";
const TARGET_COLOR = "#f87171";
// Room on the right for the target's label, clear of the bars.
const TARGET_LABEL_SPACE = 96;

function formatTick(value: number): string {
  return `$${value}`;
}

// Decision 17: weekly cost per new customer against the target line, with a
// dashed bar for an untracked week's estimate (Decision 8).
export function WeeklyChart({ chart }: { chart: WeeklyChartView }) {
  return (
    <figure className="flex flex-col gap-2" aria-label="Cost per new customer by week">
      <div className="text-muted-foreground" style={{ height: CHART_HEIGHT }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart.points} margin={{ top: 16, right: TARGET_LABEL_SPACE, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} strokeOpacity={0.15} />
            <XAxis dataKey="weekLabel" tickLine={false} stroke="currentColor" fontSize={12} />
            <YAxis tickFormatter={formatTick} stroke="currentColor" fontSize={12} width={48} />
            <Tooltip content={ChartTooltip} cursor={{ fillOpacity: 0.08 }} />
            {/* The axis fits the bars by default and drops a target above them,
                so the domain grows to keep the target in view (Decision 17). */}
            <ReferenceLine
              y={chart.targetDollars}
              ifOverflow="extendDomain"
              stroke={TARGET_COLOR}
              strokeDasharray="6 4"
              label={{ value: chart.targetText, position: "right", fill: TARGET_COLOR, fontSize: 12 }}
            />
            <Bar dataKey="costDollars" stackId="week" fill={BAR_COLOR} isAnimationActive={false} />
            <Bar dataKey="estimateDollars" stackId="week" shape={DashedBar} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-col gap-1 text-xs text-muted-foreground">
        {chart.notes.map((note) => (
          <span key={note}>{note}</span>
        ))}
      </figcaption>
    </figure>
  );
}
