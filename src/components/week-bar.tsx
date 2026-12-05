import type { ChartPoint } from "@/server/projections/admin-brand-detail";
import { topRoundedPath, weekBarColours } from "./week-bar-shape";

type BarShape = { x?: number; y?: number; width?: number; height?: number; payload?: ChartPoint };

// A measured week's bar. The estimate for an untracked week is DashedBar.
export function WeekBar({ x = 0, y = 0, width = 0, height = 0, payload }: BarShape) {
  if (height <= 0 || !payload) return <g />;
  const { fill, stroke } = weekBarColours(payload);
  return <path d={topRoundedPath({ x, y, width, height })} fill={fill} stroke={stroke} />;
}
