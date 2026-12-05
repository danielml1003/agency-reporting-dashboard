import Link from "next/link";
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminBrandCard } from "@/server/projections/admin-overview";
import { CardFigureView } from "./card-figure-view";
import { LevelBadge } from "./level-badge";

// Decision 10: one brand at a glance, with a link to the report it sees.
export function BrandCard({ card }: { card: AdminBrandCard }) {
  return (
    <Card role="region" aria-labelledby={`card-${card.slug}`}>
      <CardHeader>
        <CardTitle>
          <h3 id={`card-${card.slug}`} className="text-base font-semibold">
            {card.name}
          </h3>
        </CardTitle>
        <CardAction>
          <LevelBadge level={card.status} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-4">
          {card.figures.map((figure) => (
            <CardFigureView key={figure.label} figure={figure} />
          ))}
        </dl>
      </CardContent>
      <CardFooter className="border-t py-3">
        <Link href={card.reportHref} className="text-sm underline-offset-4 hover:underline">
          Open {card.name}&apos;s report
        </Link>
      </CardFooter>
    </Card>
  );
}
