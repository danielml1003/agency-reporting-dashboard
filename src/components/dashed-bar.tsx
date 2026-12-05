// Decision 8: the estimate for an untracked week is drawn as a dashed,
// unfilled bar labelled "estimate", so it never reads as a measured figure.
type BarShape = { x?: number; y?: number; width?: number; height?: number };

const LABEL_GAP = 6;

export function DashedBar({ x = 0, y = 0, width = 0, height = 0 }: BarShape) {
  if (height <= 0) return <g />;
  return (
    <g>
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
      <text x={x + width / 2} y={y - LABEL_GAP} textAnchor="middle" fill="currentColor" fontSize={11}>
        estimate
      </text>
    </g>
  );
}
