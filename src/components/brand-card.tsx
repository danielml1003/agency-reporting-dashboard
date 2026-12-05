import Link from "next/link";
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminBrandCard } from "@/server/projections/admin-overview";
import { FigureList } from "./figure-list";
import { LevelBadge } from "./level-badge";

// Decision 10: one brand at a glance, with a link to the report it sees.
export function BrandCard({ card }: { card: AdminBrandCard }) {
  return (
    <Card role="region" aria-labelledby={`card-${card.slug}`}>
      <CardHeader>
        <CardTitle>
          <h3 id={`card-${card.slug}`} className="text-section">
            {card.name}
          </h3>
        </CardTitle>
        <CardAction>
          <LevelBadge level={card.status} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <FigureList figures={card.figures} className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4" />
      </CardContent>
      <CardFooter className="flex justify-between gap-3 border-t py-3">
        <Link href={card.detailHref} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Details
        </Link>
        <Link href={card.reportHref} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Open {card.name}&apos;s report
        </Link>
      </CardFooter>
    </Card>
  );
}
