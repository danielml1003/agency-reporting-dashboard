import type { CardFigure } from "@/server/projections/admin-overview";
import { CardFigureView } from "./card-figure-view";

// A brand's headline figures, on its card and at the top of its detail.
export function FigureList({ figures, className = "grid grid-cols-2 gap-4" }: { figures: CardFigure[]; className?: string }) {
  return (
    <dl className={className}>
      {figures.map((figure) => (
        <CardFigureView key={figure.label} figure={figure} />
      ))}
    </dl>
  );
}
