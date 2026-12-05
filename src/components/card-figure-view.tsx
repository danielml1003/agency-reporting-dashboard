import type { CardFigure } from "@/server/projections/admin-overview";

// One figure on a brand card: label, value and small print.
export function CardFigureView({ figure }: { figure: CardFigure }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-label text-muted-foreground">{figure.label}</dt>
      <dd className="text-figure font-semibold">{figure.value}</dd>
      {figure.details.map((detail) => (
        <dd key={detail} className="text-label text-muted-foreground">
          {detail}
        </dd>
      ))}
    </div>
  );
}
