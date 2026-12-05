// Decision 8: the estimate for an untracked week is drawn as a dashed,
// unfilled bar labelled "estimate", so it never reads as a measured figure.
type BarShape = { x?: number; y?: number; width?: number; height?: number };

const LABEL_GAP = 6;
const LABEL_HALO = 4;

export function DashedBar({ x = 0, y = 0, width = 0, height = 0 }: BarShape) {
  if (height <= 0) return <g />;
  return (
    <g>
      <rect
        className="estimate-bar"
        role="img"
        aria-label="Estimate"
        x={x}
        y={y}
        width={width}
        height={height}
        fill="transparent"
        stroke="var(--chart-estimate)"
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
      {/* A card-coloured outline under the letters, so a gridline or the
          target running behind the label breaks around it. */}
      <text
        x={x + width / 2}
        y={y - LABEL_GAP}
        textAnchor="middle"
        fill="var(--chart-estimate)"
        stroke="var(--card)"
        strokeWidth={LABEL_HALO}
        paintOrder="stroke"
        fontSize={11}
      >
        estimate
      </text>
    </g>
  );
}
