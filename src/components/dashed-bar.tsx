// Decision 8: the estimate for an untracked week is drawn as a dashed,
// unfilled bar, so it never reads as a measured figure.
type BarShape = { x?: number; y?: number; width?: number; height?: number };

export function DashedBar({ x = 0, y = 0, width = 0, height = 0 }: BarShape) {
  if (height <= 0) return <g />;
  return (
    <rect
      className="estimate-bar"
      aria-label="Estimate"
      x={x}
      y={y}
      width={width}
      height={height}
      fill="transparent"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeDasharray="5 4"
    />
  );
}
