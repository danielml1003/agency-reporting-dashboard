import type { ChartPoint } from "@/server/projections/admin-brand-detail";

// ChartPoint.weekLabel carries "*" on a partial week (the projection's convention).
const PARTIAL_WEEK_MARK = "*";
const CORNER_RADIUS = 3;

export type BarBox = { x: number; y: number; width: number; height: number };
export type BarColours = { fill: string; stroke: string };

// A partial week's bar is lighter, outlined in the full bar colour so its edge
// still reads against white (task 9.1 direction).
export function weekBarColours(point: Pick<ChartPoint, "weekLabel">): BarColours {
  if (point.weekLabel.endsWith(PARTIAL_WEEK_MARK)) {
    return { fill: "var(--chart-bar-partial)", stroke: "var(--chart-bar)" };
  }
  return { fill: "var(--chart-bar)", stroke: "none" };
}

// A bar rounded at the top only, so it still sits square on the axis.
export function topRoundedPath({ x, y, width, height }: BarBox): string {
  const radius = Math.min(CORNER_RADIUS, width / 2, height);
  const right = x + width;
  const bottom = y + height;
  return `M${x},${bottom} V${y + radius} Q${x},${y} ${x + radius},${y} H${right - radius} Q${right},${y} ${right},${y + radius} V${bottom} Z`;
}
